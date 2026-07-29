import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, In } from 'typeorm';
import axios from 'axios';
import {
  OtpRequest,
  OtpRequestStatus,
  OtpRequestType,
} from '../entities/otp-request.entity';
import { User } from '../entities/user.entity';
import { EsmsCallbackDto } from '../dto/esms-callback.dto';

export interface SmsResponse {
  success: boolean;
  message: string;
  messageId?: string;
  otpRequestId?: number;
  error_type?: 'RATE_LIMITED' | 'API_ERROR' | 'VALIDATION_ERROR';
  rate_limit_info?: {
    remaining_seconds: number;
    remaining_minutes: number;
    next_allowed_at: string;
  };
}

interface EsmsApiResponse {
  CodeResult: string;
  SMSID?: string;
  ErrorMessage?: string;
  CountRegenerate?: number;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly esmsApiUrl =
    'https://rest.esms.vn/MainService.svc/json/SendMultipleMessage_V4_post_json/';
  private readonly esmsApiKey: string;
  private readonly esmsSecretKey: string;
  private readonly esmsBrandname: string;
  private readonly esmsSandbox: boolean;
  private readonly callbackUrl: string;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(OtpRequest)
    private readonly otpRequestRepository: Repository<OtpRequest>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    this.esmsApiKey = this.configService.get<string>('ESMS_API_KEY');
    this.esmsSecretKey = this.configService.get<string>('ESMS_SECRET_KEY');
    this.esmsBrandname = this.configService.get<string>(
      'ESMS_BRANDNAME',
      'Baotrixemay',
    );
    // Check explicit sandbox flag first, then fallback to NODE_ENV
    this.esmsSandbox =
      this.configService.get<string>('ESMS_SANDBOX') === '1' ||
      this.configService.get<string>('NODE_ENV') === 'development';
    // Construct callback URL - should be your public API URL
    const baseUrl = this.configService.get<string>(
      'API_BASE_URL',
      'http://localhost:3000',
    );
    this.callbackUrl = `${baseUrl}/v1/auth/sms/callback`;

    // Log configuration details (mask sensitive data)
    this.logger.log('📋 SMS Service Configuration:');
    this.logger.log(`  ✓ API URL: ${this.esmsApiUrl}`);
    this.logger.log(
      `  ✓ API Key: ${this.esmsApiKey ? '***configured***' : '❌ NOT SET'}`,
    );
    this.logger.log(
      `  ✓ Secret Key: ${this.esmsSecretKey ? '***configured***' : '❌ NOT SET'}`,
    );
    this.logger.log(`  ✓ Brandname: ${this.esmsBrandname}`);
    this.logger.log(`  ✓ Sandbox Mode: ${this.esmsSandbox}`);
    this.logger.log(`  ✓ Callback URL: ${this.callbackUrl}`);
    this.logger.log(
      `  ✓ NODE_ENV: ${this.configService.get<string>('NODE_ENV')}`,
    );
    this.logger.log(
      `  ✓ ESMS_SANDBOX env: ${this.configService.get<string>('ESMS_SANDBOX')}`,
    );

    // Validate critical configuration
    if (!this.esmsApiKey) {
      this.logger.error('❌ ESMS_API_KEY is not configured!');
    }
    if (!this.esmsSecretKey) {
      this.logger.error('❌ ESMS_SECRET_KEY is not configured!');
    }
  }

  async sendOtpSms(
    phoneNumber: string,
    otpCode: string,
    type: OtpRequestType = OtpRequestType.SIGNUP,
  ): Promise<SmsResponse> {
    this.logger.log('🚀 Starting SMS OTP send process');
    this.logger.log(`  📱 Phone: ${phoneNumber}`);
    this.logger.log(`  🔢 OTP: ${otpCode}`);
    this.logger.log(`  📋 Type: ${type}`);
    this.logger.log(`  🧪 Sandbox: ${this.esmsSandbox}`);

    // Check for recent OTP requests within the last 5 minutes
    this.logger.debug('⏱️ Checking for recent OTP requests...');
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentOtpRequest = await this.otpRequestRepository.findOne({
      where: {
        phone_number: phoneNumber,
        created_at: MoreThan(fiveMinutesAgo),
        status: In([
          OtpRequestStatus.PENDING,
          OtpRequestStatus.SENT,
          OtpRequestStatus.DELIVERED,
        ]),
      },
      order: { created_at: 'DESC' },
    });

    if (recentOtpRequest) {
      const timeDiff = Date.now() - recentOtpRequest.created_at.getTime();
      const remainingSeconds = Math.ceil((5 * 60 * 1000 - timeDiff) / 1000);
      const remainingMinutes = Math.ceil(remainingSeconds / 60);
      const nextAllowedAt = new Date(
        recentOtpRequest.created_at.getTime() + 5 * 60 * 1000,
      ).toISOString();

      this.logger.warn(`⚠️ Rate limit exceeded for phone ${phoneNumber}`);
      this.logger.warn(
        `  ⏰ Last request: ${recentOtpRequest.created_at.toISOString()}`,
      );
      this.logger.warn(`  ⏳ Wait ${remainingSeconds} more seconds`);

      return {
        success: false,
        message: `Please wait ${remainingMinutes} more minutes before requesting another OTP`,
        otpRequestId: recentOtpRequest.id,
        error_type: 'RATE_LIMITED',
        rate_limit_info: {
          remaining_seconds: remainingSeconds,
          remaining_minutes: remainingMinutes,
          next_allowed_at: nextAllowedAt,
        },
      };
    }

    // Find associated user if exists
    this.logger.debug('🔍 Looking for existing user...');
    const user = await this.userRepository.findOne({
      where: { phone_number: phoneNumber },
    });
    this.logger.log(
      `  👤 User found: ${user ? `ID ${user.id}` : 'No existing user'}`,
    );

    // Create OTP request record
    this.logger.debug('💾 Creating OTP request record...');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const otpRequest = this.otpRequestRepository.create({
      phone_number: phoneNumber,
      otp_code: otpCode,
      type,
      status: OtpRequestStatus.PENDING,
      expires_at: expiresAt,
      is_sandbox: this.esmsSandbox,
      user_id: user?.id,
    });
    const savedOtpRequest = await this.otpRequestRepository.save(otpRequest);
    this.logger.log(`  ✅ OTP request saved with ID: ${savedOtpRequest.id}`);
    this.logger.log(`  ⏰ Expires at: ${expiresAt.toISOString()}`);

    try {
      // Format the message according to eSMS template
      const content = `${this.esmsBrandname} Ma xac thuc OTP tai giaotat.com la ${otpCode}. Vui long khong chia se ma nay.`;
      this.logger.log(`  📝 SMS Content: "${content}"`);

      // If eSMS API is not configured, simulate success for development
      if (!this.esmsApiKey || !this.esmsSecretKey) {
        this.logger.warn(
          '⚠️  eSMS API credentials not configured - running in simulation mode',
        );
        this.logger.warn(`  📤 Would send OTP ${otpCode} to ${phoneNumber}`);
        this.logger.warn(`  📄 Content: ${content}`);

        // Update OTP request with simulated success
        await this.updateOtpRequestStatus(
          savedOtpRequest.id,
          OtpRequestStatus.SENT,
          'SMS sent successfully (simulated)',
          `sim_${Date.now()}`,
        );

        this.logger.log('✅ SMS simulation completed successfully');
        return {
          success: true,
          message: 'SMS sent successfully (simulated)',
          messageId: `sim_${Date.now()}`,
          otpRequestId: savedOtpRequest.id,
        };
      }

      // Prepare eSMS API request payload
      this.logger.debug('🔧 Preparing eSMS API request...');
      const requestId = `otp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const requestPayload = {
        ApiKey: this.esmsApiKey,
        Content: content,
        Phone: phoneNumber,
        SecretKey: this.esmsSecretKey,
        Brandname: this.esmsBrandname,
        SmsType: '2', // CSKH (Customer Care) type
        IsUnicode: '0', // No unicode characters
        // campaignid: 'OTP Verification',
        RequestId: requestId,
        Sandbox: this.esmsSandbox,
        CallbackUrl: this.callbackUrl,
      };

      // Log request details (mask sensitive data)
      this.logger.log('📤 eSMS API Request Details:');
      this.logger.log(`  🔑 API Key: ${this.esmsApiKey.substring(0, 8)}***`);
      this.logger.log(
        `  🔐 Secret Key: ${this.esmsSecretKey.substring(0, 8)}***`,
      );
      this.logger.log(`  📱 Phone: ${phoneNumber}`);
      this.logger.log(`  🏷️  Brandname: ${this.esmsBrandname}`);
      this.logger.log(`  📝 Content: "${content}"`);
      this.logger.log(`  🆔 Request ID: ${requestId}`);
      this.logger.log(`  🧪 Sandbox: ${requestPayload.Sandbox}`);
      this.logger.log(`  📞 Callback URL: ${this.callbackUrl}`);
      this.logger.log(`  📡 API URL: ${this.esmsApiUrl}`);

      // Update OTP request with request ID
      await this.otpRequestRepository.update(savedOtpRequest.id, {
        request_id: requestId,
      });
      this.logger.debug(
        `  ✅ Updated OTP request ${savedOtpRequest.id} with request ID: ${requestId}`,
      );

      // Make the API call
      this.logger.log('🌐 Making HTTP request to eSMS API...');
      const startTime = Date.now();

      const response = await axios.post<EsmsApiResponse>(
        this.esmsApiUrl,
        requestPayload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      const responseTime = Date.now() - startTime;
      this.logger.log(`📥 eSMS API Response received in ${responseTime}ms`);
      this.logger.log(`  📊 Status: ${response.status} ${response.statusText}`);
      this.logger.log(
        `  📋 Headers: ${JSON.stringify(response.headers, null, 2)}`,
      );
      this.logger.log(
        `  📄 Raw Response: ${JSON.stringify(response.data, null, 2)}`,
      );

      const smsResponse = await this.handleEsmsResponse(
        response.data,
        phoneNumber,
        savedOtpRequest.id,
      );

      this.logger.log(
        `🎯 Final SMS response: ${JSON.stringify(smsResponse, null, 2)}`,
      );

      return {
        ...smsResponse,
        otpRequestId: savedOtpRequest.id,
      };
    } catch (error) {
      this.logger.error('❌ SMS sending failed with error:');
      this.logger.error(`  📱 Phone: ${phoneNumber}`);
      this.logger.error(`  🆔 OTP Request ID: ${savedOtpRequest.id}`);
      this.logger.error(`  🔢 OTP Code: ${otpCode}`);

      let errorMessage = `Failed to send SMS: ${error.message}`;

      if (axios.isAxiosError(error)) {
        this.logger.error('🌐 Axios/HTTP Error Details:');
        this.logger.error(
          `  📊 Status: ${error.response?.status} ${error.response?.statusText}`,
        );
        this.logger.error(
          `  📋 Response Headers: ${JSON.stringify(error.response?.headers, null, 2)}`,
        );
        this.logger.error(
          `  📄 Response Data: ${JSON.stringify(error.response?.data, null, 2)}`,
        );
        this.logger.error(`  🔗 Request URL: ${error.config?.url}`);
        this.logger.error(
          `  📤 Request Method: ${error.config?.method?.toUpperCase()}`,
        );

        if (error.code) {
          this.logger.error(`  🔧 Error Code: ${error.code}`);
        }

        errorMessage = `eSMS API error: ${error.response?.data?.ErrorMessage || error.message}`;
      } else {
        this.logger.error(`  🐛 Non-HTTP Error: ${error.stack}`);
      }

      // Update OTP request with failure
      await this.updateOtpRequestStatus(
        savedOtpRequest.id,
        OtpRequestStatus.FAILED,
        undefined,
        undefined,
        errorMessage,
      );

      this.logger.error(
        `💾 Updated OTP request ${savedOtpRequest.id} status to FAILED`,
      );

      return {
        success: false,
        message: errorMessage,
        otpRequestId: savedOtpRequest.id,
        error_type: 'API_ERROR',
      };
    }
  }

  private async handleEsmsResponse(
    response: EsmsApiResponse,
    phoneNumber: string,
    otpRequestId: number,
  ): Promise<SmsResponse> {
    this.logger.log('🔍 Processing eSMS API response...');
    const { CodeResult, SMSID, ErrorMessage } = response;
    this.logger.log(`  📊 Code Result: ${CodeResult}`);
    this.logger.log(`  🆔 SMS ID: ${SMSID || 'N/A'}`);
    this.logger.log(`  ⚠️  Error Message: ${ErrorMessage || 'N/A'}`);

    switch (CodeResult) {
      case '100':
        this.logger.log(
          `✅ SMS sent successfully to ${phoneNumber}, SMSID: ${SMSID}`,
        );
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.SENT,
          'SMS sent successfully',
          SMSID,
        );
        return {
          success: true,
          message: 'SMS sent successfully',
          messageId: SMSID,
        };
      case '101':
        this.logger.error(`❌ eSMS authorization failed for ${phoneNumber}`);
        this.logger.error(
          '  🔍 Check your API Key and Secret Key configuration',
        );
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.FAILED,
          undefined,
          undefined,
          'SMS authorization failed - check API credentials',
        );
        return {
          success: false,
          message: 'SMS authorization failed - check API credentials',
        };
      case '104':
        this.logger.error(
          `❌ eSMS brandname not found or inactive for ${phoneNumber}`,
        );
        this.logger.error(`  🏷️  Current brandname: ${this.esmsBrandname}`);
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.FAILED,
          undefined,
          undefined,
          'SMS brandname not found or inactive',
        );
        return {
          success: false,
          message: 'SMS brandname not found or inactive',
        };
      case '124':
        this.logger.warn(`⚠️  Duplicate request ID for ${phoneNumber}`);
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.FAILED,
          undefined,
          undefined,
          'Duplicate request - SMS may have been sent already',
        );
        return {
          success: false,
          message: 'Duplicate request - SMS may have been sent already',
        };
      case '146':
        this.logger.error(`❌ eSMS template not registered for ${phoneNumber}`);
        this.logger.error(
          '  📝 Your SMS content may not match registered templates',
        );
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.FAILED,
          undefined,
          undefined,
          'SMS template not registered',
        );
        return {
          success: false,
          message: 'SMS template not registered',
        };
      default:
        this.logger.error(
          `❌ Unknown eSMS error code ${CodeResult} for ${phoneNumber}`,
        );
        this.logger.error(`  📄 Error Message: ${ErrorMessage}`);
        this.logger.error('  🔍 Check eSMS documentation for this error code');
        await this.updateOtpRequestStatus(
          otpRequestId,
          OtpRequestStatus.FAILED,
          undefined,
          undefined,
          ErrorMessage || `Unknown error (Code: ${CodeResult})`,
        );
        return {
          success: false,
          message: ErrorMessage || `Unknown error (Code: ${CodeResult})`,
        };
    }
  }

  private async updateOtpRequestStatus(
    otpRequestId: number,
    status: OtpRequestStatus,
    providerResponse?: string,
    smsId?: string,
    errorMessage?: string,
  ): Promise<void> {
    this.logger.debug(
      `💾 Updating OTP request ${otpRequestId} status to ${status}`,
    );
    if (smsId) {
      this.logger.debug(`  🆔 SMS ID: ${smsId}`);
    }
    if (errorMessage) {
      this.logger.debug(`  ⚠️  Error: ${errorMessage}`);
    }

    const updateData: Partial<OtpRequest> = {
      status,
      provider_response: providerResponse,
      sms_id: smsId,
      error_message: errorMessage,
    };
    await this.otpRequestRepository.update(otpRequestId, updateData);
    this.logger.debug(`  ✅ OTP request ${otpRequestId} updated successfully`);
  }

  async markOtpAsVerified(otpRequestId: number): Promise<void> {
    await this.otpRequestRepository.update(otpRequestId, {
      status: OtpRequestStatus.VERIFIED,
      verified_at: new Date(),
    });
  }

  async getOtpRequestById(id: number): Promise<OtpRequest | null> {
    return this.otpRequestRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async getOtpRequestsByPhoneNumber(
    phoneNumber: string,
    limit = 10,
  ): Promise<OtpRequest[]> {
    return this.otpRequestRepository.find({
      where: { phone_number: phoneNumber },
      order: { created_at: 'DESC' },
      take: limit,
      relations: ['user'],
    });
  }

  generateOtpCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async handleEsmsCallback(callbackData: EsmsCallbackDto): Promise<void> {
    const { SMSID, SendStatus, SendSuccess, SendFailed, RequestId, telcoid } =
      callbackData;

    this.logger.log(
      `Received eSMS callback for SMSID: ${SMSID}, Status: ${SendStatus}, Success: ${SendSuccess}, Failed: ${SendFailed}`,
    );

    // Find OTP request by SMS ID or Request ID
    let otpRequest: OtpRequest | null = null;

    if (SMSID) {
      otpRequest = await this.otpRequestRepository.findOne({
        where: { sms_id: SMSID },
      });
    }

    if (!otpRequest && RequestId) {
      otpRequest = await this.otpRequestRepository.findOne({
        where: { request_id: RequestId },
      });
    }

    if (!otpRequest) {
      this.logger.warn(
        `No OTP request found for SMSID: ${SMSID} or RequestId: ${RequestId}`,
      );
      return;
    }

    // Update delivery status based on callback data
    const updateData: Partial<OtpRequest> = {
      final_status: SendStatus,
      send_success: parseInt(SendSuccess, 10),
      send_failed: parseInt(SendFailed, 10),
      delivery_confirmed_at: new Date(),
      telco_id: telcoid ? parseInt(telcoid, 10) : undefined,
    };

    // Determine final status based on eSMS response
    if (SendStatus === '5') {
      // Sent completed - check if successful or failed
      if (parseInt(SendSuccess, 10) > 0) {
        updateData.status = OtpRequestStatus.DELIVERED;
        this.logger.log(
          `OTP request ${otpRequest.id} marked as DELIVERED (${SendSuccess} successful)`,
        );
      } else if (parseInt(SendFailed, 10) > 0) {
        updateData.status = OtpRequestStatus.DELIVERY_FAILED;
        this.logger.log(
          `OTP request ${otpRequest.id} marked as DELIVERY_FAILED (${SendFailed} failed)`,
        );
      }
    } else if (SendStatus === '4') {
      // Rejected
      updateData.status = OtpRequestStatus.FAILED;
      this.logger.log(
        `OTP request ${otpRequest.id} marked as FAILED (rejected)`,
      );
    }

    await this.otpRequestRepository.update(otpRequest.id, updateData);

    this.logger.log(
      `Updated OTP request ${otpRequest.id} with callback data from eSMS`,
    );
  }

  async getSmsStatistics(): Promise<{
    total_requests: number;
    pending: number;
    sent: number;
    delivered: number;
    failed: number;
    delivery_failed: number;
    verified: number;
    expired: number;
    delivery_rate: number;
    verification_rate: number;
  }> {
    const statusCounts = await this.otpRequestRepository
      .createQueryBuilder('otp')
      .select('otp.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('otp.status')
      .getRawMany();

    const stats = {
      total_requests: 0,
      pending: 0,
      sent: 0,
      delivered: 0,
      failed: 0,
      delivery_failed: 0,
      verified: 0,
      expired: 0,
      delivery_rate: 0,
      verification_rate: 0,
    };

    statusCounts.forEach((row) => {
      const count = parseInt(row.count, 10);
      stats.total_requests += count;

      switch (row.status) {
        case OtpRequestStatus.PENDING:
          stats.pending = count;
          break;
        case OtpRequestStatus.SENT:
          stats.sent = count;
          break;
        case OtpRequestStatus.DELIVERED:
          stats.delivered = count;
          break;
        case OtpRequestStatus.FAILED:
          stats.failed = count;
          break;
        case OtpRequestStatus.DELIVERY_FAILED:
          stats.delivery_failed = count;
          break;
        case OtpRequestStatus.VERIFIED:
          stats.verified = count;
          break;
        case OtpRequestStatus.EXPIRED:
          stats.expired = count;
          break;
      }
    });

    // Calculate rates
    const totalSent =
      stats.sent + stats.delivered + stats.delivery_failed + stats.verified;
    if (totalSent > 0) {
      stats.delivery_rate = Number(
        (((stats.delivered + stats.verified) / totalSent) * 100).toFixed(2),
      );
    }

    if (stats.total_requests > 0) {
      stats.verification_rate = Number(
        ((stats.verified / stats.total_requests) * 100).toFixed(2),
      );
    }

    return stats;
  }

  async checkRateLimit(phoneNumber: string): Promise<{
    is_rate_limited: boolean;
    rate_limit_info?: {
      remaining_seconds: number;
      remaining_minutes: number;
      next_allowed_at: string;
    };
  }> {
    this.logger.debug(`⏱️ Checking rate limit for ${phoneNumber}...`);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentOtpRequest = await this.otpRequestRepository.findOne({
      where: {
        phone_number: phoneNumber,
        created_at: MoreThan(fiveMinutesAgo),
        status: In([
          OtpRequestStatus.PENDING,
          OtpRequestStatus.SENT,
          OtpRequestStatus.DELIVERED,
        ]),
      },
      order: { created_at: 'DESC' },
    });

    if (recentOtpRequest) {
      const timeDiff = Date.now() - recentOtpRequest.created_at.getTime();
      const remainingSeconds = Math.ceil((5 * 60 * 1000 - timeDiff) / 1000);
      const remainingMinutes = Math.ceil(remainingSeconds / 60);
      const nextAllowedAt = new Date(
        recentOtpRequest.created_at.getTime() + 5 * 60 * 1000,
      ).toISOString();

      return {
        is_rate_limited: true,
        rate_limit_info: {
          remaining_seconds: remainingSeconds,
          remaining_minutes: remainingMinutes,
          next_allowed_at: nextAllowedAt,
        },
      };
    }

    return {
      is_rate_limited: false,
    };
  }
}
