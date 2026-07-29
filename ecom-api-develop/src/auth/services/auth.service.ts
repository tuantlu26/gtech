import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Admin } from '../entities/admin.entity';
import { SmsService } from './sms.service';
import { SignupDto } from '../dto/signup.dto';
import { VerifyOtpDto } from '../dto/verify-otp.dto';
import { SetPasswordDto } from '../dto/set-password.dto';
import { SigninDto } from '../dto/signin.dto';
import { AdminLoginDto } from '../dto/admin-login.dto';
import { CreateAdminDto } from '../dto/create-admin.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { VerifyResetOtpDto } from '../dto/verify-reset-otp.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { UpdatePasswordDto } from '../dto/update-password.dto';
import { UpdateUserMetadataDto } from '../dto/update-user-metadata.dto';
import { OtpRequestType } from '../entities/otp-request.entity';
import { AdminRole } from '../entities/admin.entity';
import {
  FileService,
  UploadedImage,
  ImageProcessingOptions,
} from '../../shared/services/file.service';
import { preparePhoneNumberForStorage } from '../../shared/utils/phone.utils';

export interface AuthResponse {
  user?: Partial<User>;
  admin?: Partial<Admin>;
  access_token?: string;
  message?: string;
  otpRequestId?: number;
  success: boolean;
  error_type?: 'RATE_LIMITED' | 'SMS_FAILED' | 'VALIDATION_ERROR';
  rate_limit_info?: {
    remaining_seconds: number;
    remaining_minutes: number;
    next_allowed_at: string;
  };
}

export interface JwtPayload {
  sub: number;
  phone_number?: string;
  email?: string;
  is_phone_verified?: boolean;
  is_admin?: boolean;
  admin_role?: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly smsService: SmsService,
    private readonly jwtService: JwtService,
    private readonly fileService: FileService,
  ) {}

  async signup(signupDto: SignupDto): Promise<AuthResponse> {
    const { phone_number: rawPhoneNumber } = signupDto;

    // Normalize phone number to E.164 format with country code
    const phone_number = preparePhoneNumberForStorage(rawPhoneNumber);

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { phone_number },
    });

    if (existingUser && !existingUser.is_active) {
      throw new ConflictException(
        'Số điện thoại đã bị vô hiệu hóa. Xin liên hệ chăm sóc khách hàng để được hỗ trợ.',
      );
    }

    if (
      existingUser &&
      existingUser.is_phone_verified &&
      existingUser.is_active
    ) {
      throw new ConflictException('Số điện thoại đã được đăng ký');
    }

    // Generate OTP
    const otpCode = this.smsService.generateOtpCode();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    let user: User;

    if (existingUser) {
      // Update existing unverified user or reactivate inactive user
      existingUser.otp_code = otpCode;
      existingUser.otp_expires_at = otpExpiresAt;
      existingUser.is_phone_verified = false; // Reset verification status
      existingUser.is_active = true; // Reactivate the account
      user = await this.userRepository.save(existingUser);
    } else {
      // Create new user
      user = this.userRepository.create({
        phone_number,
        otp_code: otpCode,
        otp_expires_at: otpExpiresAt,
        is_phone_verified: false,
        is_active: true,
      });
      user = await this.userRepository.save(user);
    }

    // Send OTP via SMS
    const smsResult = await this.smsService.sendOtpSms(
      phone_number,
      otpCode,
      OtpRequestType.SIGNUP,
    );

    if (!smsResult.success) {
      this.logger.error(
        `Failed to send OTP to ${phone_number}: ${smsResult.message}`,
      );

      // Check if it's a rate limiting error
      if (
        smsResult.error_type === 'RATE_LIMITED' &&
        smsResult.rate_limit_info
      ) {
        const { remaining_minutes, remaining_seconds, next_allowed_at } =
          smsResult.rate_limit_info;

        return {
          success: false,
          error_type: 'RATE_LIMITED',
          message: `You can only request OTP once every 5 minutes. Please wait ${remaining_minutes} more minutes (${remaining_seconds} seconds).`,
          otpRequestId: smsResult.otpRequestId,
          rate_limit_info: {
            remaining_seconds,
            remaining_minutes,
            next_allowed_at,
          },
        };
      }

      // For other SMS failures
      return {
        success: false,
        error_type: 'SMS_FAILED',
        message:
          smsResult.message || 'Failed to send OTP. Please try again later.',
      };
    }

    this.logger.log(`OTP sent successfully to ${phone_number}`);

    return {
      success: true,
      user: this.sanitizeUser(user),
      message: 'OTP sent successfully. Please check your phone.',
      otpRequestId: smsResult.otpRequestId,
    };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<AuthResponse> {
    const { phone_number: rawPhoneNumber, otp_code } = verifyOtpDto;

    // Normalize phone number to E.164 format with country code
    const phone_number = preparePhoneNumberForStorage(rawPhoneNumber);

    const user = await this.userRepository.findOne({
      where: { phone_number },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.is_phone_verified) {
      throw new BadRequestException('Số điện thoại đã được xác thực');
    }

    if (!user.otp_code || user.otp_code !== otp_code) {
      throw new UnauthorizedException('Invalid OTP code');
    }

    if (!user.otp_expires_at || user.otp_expires_at < new Date()) {
      throw new UnauthorizedException('OTP code has expired');
    }

    user.otp_code = null;
    user.otp_expires_at = null;
    user.is_phone_verified = true;
    await this.userRepository.save(user);

    // Mark OTP request as verified if we have the OTP request ID
    // We could enhance this by finding the most recent OTP request for this user
    const recentOtpRequests = await this.smsService.getOtpRequestsByPhoneNumber(
      phone_number,
      1,
    );
    if (recentOtpRequests.length > 0) {
      await this.smsService.markOtpAsVerified(recentOtpRequests[0].id);
    }

    // Generate JWT token for verified user
    const payload: JwtPayload = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`Phone number verified successfully: ${phone_number}`);

    return {
      success: true,
      user: this.sanitizeUser(user),
      access_token: accessToken,
      message: 'Phone number verified successfully',
    };
  }

  async setPassword(
    user: User,
    setPasswordDto: SetPasswordDto,
  ): Promise<AuthResponse> {
    const { password, full_name, email } = setPasswordDto;

    if (user.password) {
      throw new BadRequestException(
        'Password is already set. Use signin instead.',
      );
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Update user with password and optional details
    user.password = hashedPassword;
    user.is_phone_verified = true;
    if (full_name) user.full_name = full_name;
    if (email) user.email = email;

    await this.userRepository.save(user);

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`Password set successfully for user: ${user.phone_number}`);

    return {
      success: true,
      user: this.sanitizeUser(user),
      access_token: accessToken,
      message: 'Password set successfully',
    };
  }

  async signin(signinDto: SigninDto): Promise<AuthResponse> {
    const { phone_number: rawPhoneNumber, password } = signinDto;

    // Normalize phone number to E.164 format with country code
    const phone_number = preparePhoneNumberForStorage(rawPhoneNumber);

    const user = await this.userRepository.findOne({
      where: { phone_number },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (!user.is_phone_verified) {
      throw new UnauthorizedException('Phone number is not verified');
    }

    if (!user.password) {
      throw new BadRequestException(
        'Password is not set. Please complete registration.',
      );
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Tài khoản đã bị vô hiệu hóa');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    // Generate JWT token
    const payload: JwtPayload = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`User signed in successfully: ${phone_number}`);

    return {
      success: true,
      user: this.sanitizeUser(user),
      access_token: accessToken,
      message: 'Signed in successfully',
    };
  }

  async findUserById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async validateUser(payload: JwtPayload): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
    });

    return user;
  }

  verifyToken(token: string): any {
    return this.jwtService.verify(token);
  }

  private sanitizeUser(user: User): Partial<User> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, otp_code, otp_expires_at, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  async checkOtpRateLimit(phoneNumber: string): Promise<{
    is_rate_limited: boolean;
    rate_limit_info?: {
      remaining_seconds: number;
      remaining_minutes: number;
      next_allowed_at: string;
    };
  }> {
    return this.smsService.checkRateLimit(phoneNumber);
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<AuthResponse> {
    const { phone_number: rawPhoneNumber } = forgotPasswordDto;

    // Normalize phone number to E.164 format with country code
    const phone_number = preparePhoneNumberForStorage(rawPhoneNumber);

    // Check if user exists and has password set
    const user = await this.userRepository.findOne({
      where: { phone_number },
    });

    if (!user) {
      throw new NotFoundException('Phone number is not registered');
    }

    if (!user.is_phone_verified) {
      throw new BadRequestException('Phone number is not verified');
    }

    if (!user.password) {
      throw new BadRequestException(
        'No password set for this account. Please use signup instead.',
      );
    }

    if (!user.is_active) {
      throw new BadRequestException('Account is deactivated');
    }

    // Generate OTP for password reset
    const otpCode = this.smsService.generateOtpCode();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Update user with OTP
    user.otp_code = otpCode;
    user.otp_expires_at = otpExpiresAt;
    await this.userRepository.save(user);

    // Send OTP via SMS
    const smsResult = await this.smsService.sendOtpSms(
      phone_number,
      otpCode,
      OtpRequestType.PASSWORD_RESET,
    );

    if (!smsResult.success) {
      this.logger.error(
        `Failed to send password reset OTP to ${phone_number}: ${smsResult.message}`,
      );

      // Check if it's a rate limiting error
      if (
        smsResult.error_type === 'RATE_LIMITED' &&
        smsResult.rate_limit_info
      ) {
        const { remaining_minutes, remaining_seconds, next_allowed_at } =
          smsResult.rate_limit_info;

        return {
          success: false,
          error_type: 'RATE_LIMITED',
          message: `You can only request OTP once every 5 minutes. Please wait ${remaining_minutes} more minutes (${remaining_seconds} seconds).`,
          otpRequestId: smsResult.otpRequestId,
          rate_limit_info: {
            remaining_seconds,
            remaining_minutes,
            next_allowed_at,
          },
        };
      }

      // For other SMS failures
      return {
        success: false,
        error_type: 'SMS_FAILED',
        message:
          smsResult.message || 'Failed to send OTP. Please try again later.',
      };
    }

    this.logger.log(`Password reset OTP sent successfully to ${phone_number}`);

    return {
      success: true,
      message: 'Password reset OTP sent successfully. Please check your phone.',
      otpRequestId: smsResult.otpRequestId,
    };
  }

  async verifyResetOtp(
    verifyResetOtpDto: VerifyResetOtpDto,
  ): Promise<AuthResponse> {
    const { phone_number: rawPhoneNumber, otp_code } = verifyResetOtpDto;

    // Normalize phone number to E.164 format with country code
    const phone_number = preparePhoneNumberForStorage(rawPhoneNumber);

    const user = await this.userRepository.findOne({
      where: { phone_number },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.is_phone_verified) {
      throw new BadRequestException('Phone number is not verified');
    }

    if (!user.password) {
      throw new BadRequestException('No password set for this account');
    }

    if (!user.otp_code || user.otp_code !== otp_code) {
      throw new UnauthorizedException('Invalid OTP code');
    }

    if (!user.otp_expires_at || user.otp_expires_at < new Date()) {
      throw new UnauthorizedException('OTP code has expired');
    }

    // Mark OTP request as verified
    const recentOtpRequests = await this.smsService.getOtpRequestsByPhoneNumber(
      phone_number,
      1,
    );
    if (
      recentOtpRequests.length > 0 &&
      recentOtpRequests[0].type === OtpRequestType.PASSWORD_RESET
    ) {
      await this.smsService.markOtpAsVerified(recentOtpRequests[0].id);
    }

    // Generate a special JWT token with limited scope for password reset
    const payload: JwtPayload & { reset_token: boolean } = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
      reset_token: true,
    };
    const resetToken = this.jwtService.sign(payload, { expiresIn: '15m' }); // Short expiry for reset token

    this.logger.log(
      `Password reset OTP verified successfully: ${phone_number}`,
    );

    return {
      success: true,
      access_token: resetToken,
      message: 'OTP verified successfully. You can now reset your password.',
    };
  }

  async resetPassword(
    user: User,
    resetPasswordDto: ResetPasswordDto,
  ): Promise<AuthResponse> {
    const { password } = resetPasswordDto;

    if (!user.is_phone_verified) {
      throw new BadRequestException('Phone number is not verified');
    }

    if (!user.is_active) {
      throw new BadRequestException('Account is deactivated');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Update user with new password and clear OTP
    user.password = hashedPassword;
    user.otp_code = null;
    user.otp_expires_at = null;
    await this.userRepository.save(user);

    // Generate new regular JWT token
    const payload: JwtPayload = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(
      `Password reset successfully for user: ${user.phone_number}`,
    );

    return {
      success: true,
      user: this.sanitizeUser(user),
      access_token: accessToken,
      message: 'Password reset successfully',
    };
  }

  async updatePassword(
    user: User,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<AuthResponse> {
    const { current_password, new_password } = updatePasswordDto;

    if (!user.is_phone_verified) {
      throw new BadRequestException('Phone number is not verified');
    }

    if (!user.password) {
      throw new BadRequestException(
        'No password set for this account. Please set a password first.',
      );
    }

    if (!user.is_active) {
      throw new BadRequestException('Account is deactivated');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      current_password,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Check if new password is different from current password
    const isSamePassword = await bcrypt.compare(new_password, user.password);
    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(new_password, saltRounds);

    // Update user with new password
    user.password = hashedPassword;
    await this.userRepository.save(user);

    // Generate new JWT token (optional - could be used to invalidate old sessions)
    const payload: JwtPayload = {
      sub: user.id,
      phone_number: user.phone_number,
      is_phone_verified: user.is_phone_verified,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(
      `Password updated successfully for user: ${user.phone_number}`,
    );

    return {
      success: true,
      user: this.sanitizeUser(user),
      access_token: accessToken,
      message: 'Password updated successfully',
    };
  }

  async updateUserMetadata(
    userId: number,
    updateUserMetadataDto: UpdateUserMetadataDto,
  ): Promise<User> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check email uniqueness if email is being updated
    if (
      updateUserMetadataDto.email &&
      updateUserMetadataDto.email !== user.email
    ) {
      const existingUserWithEmail = await this.userRepository.findOne({
        where: { email: updateUserMetadataDto.email },
      });
      if (existingUserWithEmail && existingUserWithEmail.id !== userId) {
        throw new ConflictException('Email already exists');
      }
    }

    // Update user fields
    if (updateUserMetadataDto.full_name !== undefined) {
      user.full_name = updateUserMetadataDto.full_name;
    }
    if (updateUserMetadataDto.email !== undefined) {
      user.email = updateUserMetadataDto.email;
    }
    if (updateUserMetadataDto.metadata !== undefined) {
      user.metadata = updateUserMetadataDto.metadata;
    }

    const updatedUser = await this.userRepository.save(user);

    this.logger.log(`User ${userId} metadata updated successfully`);
    return updatedUser;
  }

  // Admin authentication methods
  async createAdmin(createAdminDto: CreateAdminDto): Promise<Admin> {
    const {
      email,
      password,
      full_name,
      role = AdminRole.ADMIN,
    } = createAdminDto;

    // Check if admin already exists
    const existingAdmin = await this.adminRepository.findOne({
      where: { email },
    });

    if (existingAdmin) {
      throw new ConflictException('Email is already registered');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create admin
    const admin = this.adminRepository.create({
      email,
      password: hashedPassword,
      full_name,
      role,
      is_active: true,
    });

    const savedAdmin = await this.adminRepository.save(admin);
    this.logger.log(`Admin created successfully: ${email}`);

    return savedAdmin;
  }

  async adminLogin(adminLoginDto: AdminLoginDto): Promise<AuthResponse> {
    const { email, password } = adminLoginDto;

    // Find admin by email
    const admin = await this.adminRepository.findOne({
      where: { email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!admin.is_active) {
      throw new UnauthorizedException('Admin account is deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    admin.last_login_at = new Date();
    await this.adminRepository.save(admin);

    // Generate JWT token
    const payload: JwtPayload = {
      sub: admin.id,
      email: admin.email,
      is_admin: true,
      admin_role: admin.role,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`Admin logged in successfully: ${email}`);

    return {
      success: true,
      admin: this.sanitizeAdmin(admin),
      access_token: accessToken,
      message: 'Admin login successful',
    };
  }

  async findAdminById(id: number): Promise<Admin | null> {
    return this.adminRepository.findOne({ where: { id } });
  }

  async validateAdmin(payload: JwtPayload): Promise<Admin | null> {
    if (!payload.is_admin || !payload.email) {
      return null;
    }
    return this.adminRepository.findOne({ where: { email: payload.email } });
  }

  private sanitizeAdmin(admin: Admin): Partial<Admin> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...sanitizedAdmin } = admin;
    return sanitizedAdmin;
  }

  /**
   * Upload user avatar
   */
  async uploadAvatar(
    userId: number,
    file: Express.Multer.File,
    options: ImageProcessingOptions = {},
  ): Promise<UploadedImage> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete existing avatar if exists
    if (user.avatar) {
      try {
        await this.fileService.deleteImage(
          user.avatar.id,
          'avatars',
          '.jpg',
          false,
        );
        this.logger.log(
          `Deleted existing avatar for user ${userId}: ${user.avatar.id}`,
        );
      } catch (error) {
        this.logger.warn(
          `Failed to delete existing avatar for user ${userId}: ${error.message}`,
        );
      }
    }

    // Upload new avatar
    const uploadedImage = await this.fileService.uploadImage(file, 'avatars', {
      generateWebP: options.generateWebP ?? true,
      sizes: {
        thumbnail: 64,
        small: 128,
        medium: 256,
        large: 512,
      },
    });

    // Update user with new avatar
    user.avatar = uploadedImage;
    await this.userRepository.save(user);

    this.logger.log(
      `Avatar uploaded successfully for user ${userId}: ${uploadedImage.id}`,
    );

    return uploadedImage;
  }

  /**
   * Delete user avatar
   */
  async deleteAvatar(userId: number): Promise<void> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.avatar) {
      throw new NotFoundException('User does not have an avatar');
    }

    // Store avatar ID before deleting
    const avatarId = user.avatar.id;

    // Delete from storage
    await this.fileService.deleteImage(
      user.avatar.id,
      'avatars',
      '.jpg',
      false,
    );

    // Update user record
    user.avatar = null;
    await this.userRepository.save(user);

    this.logger.log(
      `Avatar deleted successfully for user ${userId}: ${avatarId}`,
    );
  }

  /**
   * Get user avatar
   */
  async getUserAvatar(userId: number): Promise<UploadedImage | null> {
    const user = await this.findUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.avatar || null;
  }
}
