import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { SmsService } from './services/sms.service';
import { UserManagementService } from './services/user-management.service';
import { AdminManagementService } from './services/admin-management.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AdminGuard } from './guards/admin.guard';
import { UserManagementController } from './controllers/user-management.controller';
import { AdminManagementController } from './controllers/admin-management.controller';
import { User } from './entities/user.entity';
import { OtpRequest } from './entities/otp-request.entity';
import { Admin } from './entities/admin.entity';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, OtpRequest, Admin]),
    PassportModule,
    SharedModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN', '7d'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AuthController,
    UserManagementController,
    AdminManagementController,
  ],
  providers: [
    AuthService,
    SmsService,
    UserManagementService,
    AdminManagementService,
    JwtStrategy,
    AdminGuard,
  ],
  exports: [
    AuthService,
    UserManagementService,
    AdminManagementService,
    JwtStrategy,
    AdminGuard,
  ],
})
export class AuthModule {}
