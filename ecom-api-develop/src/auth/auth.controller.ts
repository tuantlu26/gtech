import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Logger,
  Param,
  Query,
  NotFoundException,
  HttpException,
  HttpStatus,
  Delete,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  Put,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService, AuthResponse } from './services/auth.service';
import { SignupDto } from './dto/signup.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import { SigninDto } from './dto/signin.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyResetOtpDto } from './dto/verify-reset-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UploadAvatarDto } from './dto/upload-avatar.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from './entities/user.entity';
import { SmsService } from './services/sms.service';
import { EsmsCallbackDto } from './dto/esms-callback.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { Admin } from './entities/admin.entity';
import { AdminGuard } from './guards/admin.guard';
import { AdminRoles } from './decorators/admin-roles.decorator';
import { AdminRole } from './entities/admin.entity';
import { UploadedImage } from '../shared/services/file.service';
import { UpdateUserMetadataDto } from './dto/update-user-metadata.dto';

@ApiTags('Authentication')
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly authService: AuthService,
    private readonly smsService: SmsService,
  ) {}

  @Post('signup')
  @ApiOperation({
    summary: 'Sign up with phone number',
    description: 'Register a new user with phone number and send OTP via SMS',
  })
  @ApiBody({ type: SignupDto })
  @ApiResponse({
    status: 201,
    description: 'OTP sent successfully',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
      },
    },
  })
  @ApiResponse({ status: 409, description: 'Phone number already registered' })
  @ApiResponse({
    status: 400,
    description: 'Invalid phone number or SMS failed',
  })
  @ApiResponse({
    status: 429,
    description: 'Rate limited - too many OTP requests',
  })
  async signup(@Body() signupDto: SignupDto): Promise<AuthResponse> {
    this.logger.log(`Signup attempt for phone: ${signupDto.phone_number}`);

    const result = await this.authService.signup(signupDto);

    // Handle error cases with appropriate HTTP status codes
    if (!result.success) {
      if (result.error_type === 'RATE_LIMITED') {
        throw new HttpException(
          {
            success: false,
            message: result.message,
            error_type: result.error_type,
            otpRequestId: result.otpRequestId,
            rate_limit_info: result.rate_limit_info,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      if (result.error_type === 'SMS_FAILED') {
        throw new HttpException(
          {
            success: false,
            message: result.message,
            error_type: result.error_type,
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    return result;
  }

  @Post('verify-otp')
  @ApiOperation({
    summary: 'Verify OTP code',
    description: 'Verify the OTP code sent via SMS and receive JWT token',
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        access_token: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto): Promise<AuthResponse> {
    this.logger.log(`OTP verification for phone: ${verifyOtpDto.phone_number}`);
    return this.authService.verifyOtp(verifyOtpDto);
  }

  @Post('set-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Set user password',
    description:
      'Set password after OTP verification (requires JWT token from OTP verification)',
  })
  @ApiBody({ type: SetPasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password set successfully',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        access_token: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Phone not verified or password already set',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
  })
  async setPassword(
    @Body() setPasswordDto: SetPasswordDto,
    @Request() req: any,
  ): Promise<AuthResponse> {
    this.logger.log(`Setting password for user: ${req.user.id}`);
    return this.authService.setPassword(req.user, setPasswordDto);
  }

  @Post('signin')
  @ApiOperation({
    summary: 'Sign in with password',
    description: 'Sign in with phone number and password to get JWT token',
  })
  @ApiBody({ type: SigninDto })
  @ApiResponse({
    status: 200,
    description: 'Signed in successfully',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        access_token: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({
    status: 400,
    description: 'Account not verified or password not set',
  })
  async signin(@Body() signinDto: SigninDto): Promise<AuthResponse> {
    this.logger.log(`Signin attempt for phone: ${signinDto.phone_number}`);
    return this.authService.signin(signinDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Get current user profile information',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: User,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@Request() req: any): Promise<Partial<User>> {
    this.logger.log(`Profile request for user: ${req.user.id}`);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, otp_code, otp_expires_at, ...userProfile } = req.user;
    return userProfile;
  }

  @Put('metadata')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update user profile and metadata',
    description:
      'Update current user profile information (name, email) and metadata with any unstructured data',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile updated successfully',
    type: User,
  })
  @ApiResponse({
    status: 400,
    description: 'Email already exists',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateUserMetadata(
    @Request() req: any,
    @Body() updateUserMetadataDto: UpdateUserMetadataDto,
  ): Promise<User> {
    this.logger.log(`Updating profile for user: ${req.user.id}`);
    return this.authService.updateUserMetadata(
      req.user.id,
      updateUserMetadataDto,
    );
  }

  @Post('avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upload user avatar',
    description: 'Upload or update user avatar image',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadAvatarDto })
  @ApiResponse({
    status: 201,
    description: 'Avatar uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid file or upload failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async uploadAvatar(
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    this.logger.log(`Avatar upload request for user: ${req.user.id}`);
    return this.authService.uploadAvatar(req.user.id, file, { generateWebP });
  }

  @Get('avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user avatar',
    description: 'Get current user avatar information',
  })
  @ApiResponse({
    status: 200,
    description: 'Avatar retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Avatar not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAvatar(@Request() req: any): Promise<UploadedImage | null> {
    this.logger.log(`Avatar get request for user: ${req.user.id}`);
    return this.authService.getUserAvatar(req.user.id);
  }

  @Delete('avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete user avatar',
    description: 'Delete current user avatar',
  })
  @ApiResponse({
    status: 204,
    description: 'Avatar deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Avatar not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteAvatar(@Request() req: any): Promise<void> {
    this.logger.log(`Avatar delete request for user: ${req.user.id}`);
    return this.authService.deleteAvatar(req.user.id);
  }

  @Get('admin/test')
  @ApiOperation({
    summary: 'Admin test endpoint',
    description: 'Test endpoint to verify auth module is working',
  })
  @ApiResponse({
    status: 200,
    description: 'Auth module test successful',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  adminTest(): { message: string } {
    this.logger.log('Auth admin test endpoint called');
    return { message: 'Auth module is working' };
  }

  @Get('admin/otp-requests/:phoneNumber')
  @ApiOperation({
    summary: 'Get OTP requests for phone number (Admin)',
    description: 'Retrieve OTP request history for debugging and tracing',
  })
  @ApiParam({
    name: 'phoneNumber',
    description: 'Phone number to get OTP requests for',
    example: '+84901234567',
  })
  @ApiQuery({
    name: 'limit',
    description: 'Maximum number of requests to return',
    example: 10,
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'OTP requests retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          phone_number: { type: 'string' },
          otp_code: { type: 'string' },
          type: { type: 'string' },
          status: { type: 'string' },
          sms_id: { type: 'string' },
          request_id: { type: 'string' },
          provider_response: { type: 'string' },
          error_message: { type: 'string' },
          expires_at: { type: 'string' },
          verified_at: { type: 'string' },
          is_sandbox: { type: 'boolean' },
          created_at: { type: 'string' },
          updated_at: { type: 'string' },
        },
      },
    },
  })
  async getOtpRequests(
    @Param('phoneNumber') phoneNumber: string,
    @Query('limit') limit = 10,
  ) {
    this.logger.log(`Admin: Getting OTP requests for phone: ${phoneNumber}`);
    return this.smsService.getOtpRequestsByPhoneNumber(phoneNumber, +limit);
  }

  @Get('admin/otp-request/:id')
  @ApiOperation({
    summary: 'Get OTP request by ID (Admin)',
    description: 'Retrieve specific OTP request details for debugging',
  })
  @ApiParam({
    name: 'id',
    description: 'OTP request ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'OTP request retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'OTP request not found',
  })
  async getOtpRequestById(@Param('id') id: number) {
    this.logger.log(`Admin: Getting OTP request with ID: ${id}`);
    const otpRequest = await this.smsService.getOtpRequestById(+id);
    if (!otpRequest) {
      throw new NotFoundException('OTP request not found');
    }
    return otpRequest;
  }

  @Get('sms/callback')
  @ApiOperation({
    summary: 'eSMS delivery status callback',
    description: 'Webhook endpoint for eSMS to report SMS delivery status',
  })
  @ApiResponse({
    status: 200,
    description: 'Callback processed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid callback data',
  })
  async handleSmsCallback(@Query() callbackData: EsmsCallbackDto) {
    try {
      this.logger.log(
        `Received eSMS callback for SMSID: ${callbackData.SMSID}`,
      );
      await this.smsService.handleEsmsCallback(callbackData);
      return {
        success: true,
        message: 'Callback processed successfully',
      };
    } catch (error) {
      this.logger.error(
        `Error processing eSMS callback: ${error.message}`,
        error.stack,
      );
      return {
        success: false,
        message: 'Error processing callback',
      };
    }
  }

  @Get('admin/sms-stats')
  @ApiOperation({
    summary: 'Get SMS delivery statistics (Admin)',
    description: 'Get overall SMS delivery statistics for monitoring',
  })
  @ApiResponse({
    status: 200,
    description: 'SMS statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total_requests: { type: 'number' },
        pending: { type: 'number' },
        sent: { type: 'number' },
        delivered: { type: 'number' },
        failed: { type: 'number' },
        delivery_failed: { type: 'number' },
        verified: { type: 'number' },
        expired: { type: 'number' },
        delivery_rate: { type: 'number' },
        verification_rate: { type: 'number' },
      },
    },
  })
  async getSmsStatistics() {
    this.logger.log('Admin: Getting SMS delivery statistics');

    const stats = await this.smsService.getSmsStatistics();
    return stats;
  }

  @Post('forgot-password')
  @ApiOperation({
    summary: 'Request password reset OTP',
    description: 'Send OTP code to registered phone number for password reset',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password reset OTP sent successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        otpRequestId: { type: 'number' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Phone not verified or no password set',
  })
  @ApiResponse({ status: 404, description: 'Phone number not registered' })
  @ApiResponse({ status: 429, description: 'Rate limited - too many requests' })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<AuthResponse> {
    this.logger.log(
      `Forgot password request for phone: ${forgotPasswordDto.phone_number}`,
    );

    const result = await this.authService.forgotPassword(forgotPasswordDto);

    // Handle error cases with appropriate HTTP status codes
    if (!result.success) {
      if (result.error_type === 'RATE_LIMITED') {
        throw new HttpException(
          {
            success: false,
            message: result.message,
            error_type: result.error_type,
            otpRequestId: result.otpRequestId,
            rate_limit_info: result.rate_limit_info,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      if (result.error_type === 'SMS_FAILED') {
        throw new HttpException(
          {
            success: false,
            message: result.message,
            error_type: result.error_type,
          },
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    return result;
  }

  @Post('verify-reset-otp')
  @ApiOperation({
    summary: 'Verify password reset OTP',
    description:
      'Verify the OTP code for password reset and receive temporary reset token',
  })
  @ApiBody({ type: VerifyResetOtpDto })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully, reset token provided',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        access_token: { type: 'string' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyResetOtp(
    @Body() verifyResetOtpDto: VerifyResetOtpDto,
  ): Promise<AuthResponse> {
    this.logger.log(
      `Reset OTP verification for phone: ${verifyResetOtpDto.phone_number}`,
    );
    return this.authService.verifyResetOtp(verifyResetOtpDto);
  }

  @Post('reset-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Reset password',
    description:
      'Set new password using the temporary reset token (expires in 15 minutes)',
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        user: { type: 'object' },
        access_token: { type: 'string' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or expired reset token',
  })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
    @Request() req: any,
  ): Promise<AuthResponse> {
    this.logger.log(`Resetting password for user: ${req.user.id}`);
    return this.authService.resetPassword(req.user, resetPasswordDto);
  }

  @Post('update-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update user password',
    description:
      'Update current password by providing current password and new password',
  })
  @ApiBody({ type: UpdatePasswordDto })
  @ApiResponse({
    status: 200,
    description: 'Password updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        user: { type: 'object' },
        access_token: { type: 'string' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Phone not verified, no password set, account deactivated, or new password same as current',
  })
  @ApiResponse({
    status: 401,
    description:
      'Unauthorized - Invalid or missing JWT token, or incorrect current password',
  })
  async updatePassword(
    @Body() updatePasswordDto: UpdatePasswordDto,
    @Request() req: any,
  ): Promise<AuthResponse> {
    this.logger.log(`Updating password for user: ${req.user.id}`);
    return this.authService.updatePassword(req.user, updatePasswordDto);
  }

  // Admin authentication endpoints
  @Post('admin/login')
  @ApiOperation({
    summary: 'Admin login',
    description: 'Login with admin email and password',
  })
  @ApiBody({ type: AdminLoginDto })
  @ApiResponse({
    status: 200,
    description: 'Admin login successful',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        admin: { type: 'object' },
        access_token: { type: 'string' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async adminLogin(
    @Body() adminLoginDto: AdminLoginDto,
  ): Promise<AuthResponse> {
    this.logger.log(`Admin login attempt for email: ${adminLoginDto.email}`);
    return this.authService.adminLogin(adminLoginDto);
  }

  @Post('admin/create')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @AdminRoles(AdminRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create admin user',
    description: 'Create a new admin user (Super Admin only)',
  })
  @ApiBody({ type: CreateAdminDto })
  @ApiResponse({
    status: 201,
    description: 'Admin created successfully',
    type: Admin,
  })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async createAdmin(@Body() createAdminDto: CreateAdminDto): Promise<Admin> {
    this.logger.log(`Creating admin for email: ${createAdminDto.email}`);
    const admin = await this.authService.createAdmin(createAdminDto);
    return admin;
  }

  @Get('admin/profile')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get admin profile',
    description: 'Get current admin user profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin profile retrieved successfully',
    type: Admin,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAdminProfile(@Request() req: any): Promise<Partial<Admin>> {
    this.logger.log(`Getting admin profile for: ${req.user.email}`);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...adminProfile } = req.user;
    return adminProfile;
  }

  @Get('admin/dashboard/test')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Admin dashboard test',
    description: 'Test endpoint to verify admin authentication and permissions',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin dashboard test successful',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        admin: { type: 'object' },
        timestamp: { type: 'string' },
        permissions: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  async adminDashboardTest(@Request() req: any) {
    this.logger.log(`Admin dashboard test accessed by: ${req.user.email}`);

    const admin = req.user as Admin;
    const permissions = [];

    // Determine permissions based on role
    switch (admin.role) {
      case AdminRole.SUPER_ADMIN:
        permissions.push(
          'manage_admins',
          'manage_system',
          'view_all_data',
          'manage_users',
        );
        break;
      case AdminRole.ADMIN:
        permissions.push('manage_system', 'view_all_data', 'manage_users');
        break;
      case AdminRole.MODERATOR:
        permissions.push('view_all_data', 'moderate_content');
        break;
    }

    return {
      message: 'Admin dashboard test successful! You have admin access.',
      admin: {
        id: admin.id,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        last_login_at: admin.last_login_at,
      },
      timestamp: new Date().toISOString(),
      permissions,
    };
  }
}
