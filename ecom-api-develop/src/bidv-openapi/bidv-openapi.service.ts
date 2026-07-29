import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IBidvEncryptBody,
  IBidvGenerateQrCodeReq,
  IBidvGenerateQrCodeRes,
  IBidvGetAccessTokenRequest,
  IBidvGetAccessTokenResponse,
} from './interfaces/bidv-openapi.interface';
import {
  BIDV_HEADER_CERTIFICATE,
  BIDV_HEADER_CHANNEL,
  BIDV_HEADER_INTERACTION_ID,
  BIDV_HEADER_SIGNATURE,
  BIDV_HEADER_TIMESTAMP,
  BIDV_OPEN_API_GET_TOKEN_CONTENT_TYPE,
  BIDV_OPEN_API_GRANT_TYPE,
} from './constants/bidv-openapi.constants';
import axios, { isAxiosError } from 'axios';
import {
  importPKCS8,
  SignJWT,
  GeneralEncrypt,
  base64url,
  importJWK,
} from 'jose';
import { TextEncoder } from 'util';
import { BidvScope } from './enums/bidv-openapi.enums';
import { createHmac } from 'crypto';
import {
  IBidvWebhookGetBillReq,
  IBidvWebhookPayBillReq,
} from 'src/bidv-webhook-logs/interfaces/bidv-webhook-logs.interface';

@Injectable()
export class BidvOpenApiService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly symmetricKey: string;
  private readonly bidvHost: string;
  private readonly privateKey: string;
  private readonly certificate: string;
  private readonly endpointGenerateQrCode: string;
  private readonly codeVA: string;
  private readonly accountName: string;
  private readonly secretCode: string;

  readonly serviceId: string;

  constructor(configService: ConfigService) {
    this.clientId = configService.get('BIDV_CLIENT_ID');
    this.clientSecret = configService.get('BIDV_CLIENT_SECRET');
    this.bidvHost = configService.get('BIDV_HOST');
    this.symmetricKey = configService.get('BIDV_SYMMETRIC_KEY');
    this.privateKey = configService.get('BIDV_PRIVATE_KEY');
    this.certificate = configService.get('BIDV_CERTIFICATE');
    this.endpointGenerateQrCode = configService.get(
      'BIDV_ENDPOINT_GENERATE_QR_CODE',
    );
    this.serviceId = configService.get('BIDV_SERVICE_ID');
    this.accountName = configService.get('BIDV_ACCOUNT_NAME');
    this.codeVA = configService.get('BIDV_VA_CODE');
    this.secretCode = configService.get('BIDV_SECRET_CODE');

    // Log configuration to check for missing values
    console.log('🔍 BIDV Service Configuration Check:', {
      clientId: this.clientId ? 'SET' : 'UNDEFINED',
      clientSecret: this.clientSecret ? 'SET' : 'UNDEFINED',
      bidvHost: this.bidvHost ? 'SET' : 'UNDEFINED',
      symmetricKey: this.symmetricKey ? 'SET' : 'UNDEFINED',
      privateKey: this.privateKey ? 'SET' : 'UNDEFINED',
      certificate: this.certificate ? 'SET' : 'UNDEFINED',
      endpointGenerateQrCode: this.endpointGenerateQrCode ? 'SET' : 'UNDEFINED',
      serviceId: this.serviceId ? 'SET' : 'UNDEFINED',
      accountName: this.accountName ? 'SET' : 'UNDEFINED',
      codeVA: this.codeVA ? 'SET' : 'UNDEFINED',
      secretCode: this.secretCode ? 'SET' : 'UNDEFINED',
    });

    // Log the actual values for debugging (be careful with sensitive data)
    console.log('🔍 BIDV Service Configuration Values:', {
      clientId: this.clientId,
      bidvHost: this.bidvHost,
      serviceId: this.serviceId,
      accountName: this.accountName,
      codeVA: this.codeVA,
      endpointGenerateQrCode: this.endpointGenerateQrCode,
    });
  }

  private async getAccessToken(scope: BidvScope): Promise<string> {
    try {
      const url = `${this.bidvHost}/bidvorg/service/openapi/oauth2/token`;
      const body: IBidvGetAccessTokenRequest = {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        grant_type: BIDV_OPEN_API_GRANT_TYPE,
        scope: scope,
      };
      const response = await axios.post<IBidvGetAccessTokenResponse>(
        url,
        body,
        {
          headers: {
            'Content-Type': BIDV_OPEN_API_GET_TOKEN_CONTENT_TYPE,
          },
        },
      );

      const data = response.data;

      return data.access_token;
    } catch (error) {
      throw error;
    }
  }

  private async encryptBody(body: unknown) {
    try {
      const keyBuffer = Buffer.from(this.symmetricKey, 'hex');
      const key = base64url.encode(keyBuffer);
      const jwk = await importJWK(
        {
          kty: 'oct',
          k: key,
        },
        'A128GCM',
      );

      const encoder = new TextEncoder();
      const encrypted = await new GeneralEncrypt(
        encoder.encode(JSON.stringify(body)),
      )
        .setProtectedHeader({
          enc: 'A128GCM',
          alg: 'A256KW',
          typ: 'JOSE',
          iat: new Date().getTime() / 1000,
        })
        .addRecipient(jwk)
        .encrypt();

      const result: IBidvEncryptBody = {
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        protected: encrypted.protected,
        tag: encrypted.tag,
        recipients: [
          {
            encrypted_key: encrypted.recipients[0]?.encrypted_key,
            header: {},
          },
        ],
      };

      return result;
    } catch (error) {
      throw error;
    }
  }

  private async signBody(payload: IBidvEncryptBody): Promise<string> {
    try {
      const privateKey = await importPKCS8(this.privateKey, 'RS256');

      const jws = await new SignJWT({ ...payload })
        .setProtectedHeader({ alg: 'RS256' })
        .sign(privateKey);

      const [header, , signature] = jws.split('.');

      return `${header}..${signature}`;
    } catch (error) {
      throw error;
    }
  }

  isValidSignatureGetBill(body: IBidvWebhookGetBillReq): boolean {
    const dataStr = `${this.secretCode}|${body.service_id ?? this.serviceId}|${body.customer_id}`;
    const sign = createHmac('sha256', this.secretCode)
      .update(dataStr)
      .digest('base64');
    return body.checksum === sign;
  }

  isValidSignaturePayBill(body: IBidvWebhookPayBillReq): boolean {
    const dataStr = `${this.secretCode}|${body.trans_id}|${body.bill_id}|${body.amount}`;
    const sign = createHmac('sha256', this.secretCode)
      .update(dataStr)
      .digest('base64');

    return body.checksum === sign;
  }

  async generateQrCode(
    body: Omit<IBidvGenerateQrCodeReq, 'serviceId' | 'name'>,
  ): Promise<IBidvGenerateQrCodeRes> {
    try {
      // Log input parameters with detailed pricing info
      console.log('🔍 BIDV generateQrCode - Input body:', body);
      console.log('🔍 BIDV generateQrCode - Pricing Analysis:', {
        originalAmount: body.amount,
        amountType: typeof body.amount,
        amountLength: body.amount?.length,
        amountAsNumber: Number(body.amount),
        amountParsed: parseFloat(body.amount),
        isValidNumber: !isNaN(Number(body.amount)),
        hasDecimal: body.amount?.includes('.'),
        description: body.description,
        code: body.code,
      });
      console.log('🔍 BIDV generateQrCode - Configuration:', {
        accountName: this.accountName,
        codeVA: this.codeVA,
        codeVADefined: this.codeVA !== undefined,
        codeVAType: typeof this.codeVA,
        serviceId: this.serviceId,
        bidvHost: this.bidvHost,
        endpointGenerateQrCode: this.endpointGenerateQrCode,
      });

      const extraInfo = {
        extraInfo1: this.accountName,
        extraInfo2: `${this.codeVA || ''}${body.code}`,
        extraInfo3: body.description,
        extraInfo4: 'BIDV',
      };

      console.log('🔍 BIDV generateQrCode - extraInfo:', extraInfo);

      // Warn about configuration issues
      if (!this.codeVA) {
        console.warn(
          '⚠️ BIDV generateQrCode - WARNING: BIDV_VA_CODE is not configured, extraInfo2 may be invalid',
        );
      }

      const url = `${this.bidvHost}/${this.endpointGenerateQrCode}`;
      const _body: IBidvGenerateQrCodeReq = {
        ...body,
        serviceId: this.serviceId,
        name: this.accountName,
      };

      console.log(
        '🔍 BIDV generateQrCode - Final request body before encryption:',
        _body,
      );
      console.log('🔍 BIDV generateQrCode - Final amount field analysis:', {
        finalAmount: _body.amount,
        finalAmountType: typeof _body.amount,
        finalAmountAsNumber: Number(_body.amount),
        serviceId: _body.serviceId,
        name: _body.name,
      });
      console.log('🔍 BIDV generateQrCode - Request URL:', url);

      const accessToken = await this.getAccessToken(BidvScope.READ);
      console.log('🔍 BIDV generateQrCode - Access token obtained:', {
        tokenExists: !!accessToken,
        tokenLength: accessToken?.length,
      });

      // Log the body before encryption
      console.log(
        '📦 BIDV generateQrCode - Body before encryption:',
        JSON.stringify(_body, null, 2),
      );

      const encryptBody = await this.encryptBody(_body);
      console.log('🔐 BIDV generateQrCode - Body encrypted successfully:', {
        encryptedBodyExists: !!encryptBody,
        hasCiphertext: !!encryptBody.ciphertext,
        hasIv: !!encryptBody.iv,
        hasTag: !!encryptBody.tag,
        recipientsCount: encryptBody.recipients?.length || 0,
      });

      const signature = await this.signBody(encryptBody);
      console.log('✍️ BIDV generateQrCode - Body signed successfully:', {
        signatureExists: !!signature,
        signatureLength: signature?.length,
      });

      // Log request headers
      const headers = {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        [BIDV_HEADER_TIMESTAMP]: new Date().toISOString(),
        [BIDV_HEADER_CHANNEL]: `GTECH-${body.code}`,
        [BIDV_HEADER_INTERACTION_ID]: body.code,
        [BIDV_HEADER_SIGNATURE]: signature,
        [BIDV_HEADER_CERTIFICATE]: this.certificate,
      };

      console.log('🔍 BIDV generateQrCode - Request headers:', {
        ...headers,
        Authorization: 'Bearer [HIDDEN]',
        [BIDV_HEADER_CERTIFICATE]: '[HIDDEN]',
      });

      console.log('🚀 BIDV generateQrCode - Making API request to:', url);
      console.log('🚀 BIDV generateQrCode - Request summary:', {
        url,
        method: 'POST',
        hasEncryptedBody: !!encryptBody,
        requestTimestamp: new Date().toISOString(),
        channel: `GTECH-${body.code}`,
        interactionId: body.code,
      });

      const response = await axios.post<IBidvGenerateQrCodeRes>(
        url,
        encryptBody,
        {
          headers,
        },
      );

      console.log('✅ BIDV generateQrCode - Raw response received:', {
        status: response.status,
        statusText: response.statusText,
        hasData: !!response.data,
        responseTimestamp: new Date().toISOString(),
      });
      console.log('🔍 BIDV generateQrCode - Raw response data:', response.data);

      // Check for errors in response
      if (response.data?.errorCode) {
        console.log('❌ BIDV generateQrCode - Error in response:', {
          errorCode: response.data.errorCode,
          errorDesc: response.data.errorDesc,
          originalAmount: body.amount,
          finalAmount: _body.amount,
          serviceId: _body.serviceId,
        });
      } else {
        console.log('✅ BIDV generateQrCode - Success response:', {
          originalAmount: body.amount,
          finalAmount: _body.amount,
          hasData: !!response.data,
        });
      }

      const finalResponse = { ...response.data, ...extraInfo };
      console.log(
        '🔍 BIDV generateQrCode - Final response with extraInfo:',
        finalResponse,
      );

      return finalResponse;
    } catch (error) {
      if (isAxiosError(error) && error.response?.data) {
        console.log('❌ BIDV generateQrCode - Axios error response:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          originalAmount: body.amount,
        });
        return error.response.data;
      }

      console.log('❌ BIDV generateQrCode - Unexpected error:', {
        error: error.message,
        stack: error.stack,
        originalAmount: body.amount,
        inputBody: body,
      });
      throw error;
    }
  }
}
