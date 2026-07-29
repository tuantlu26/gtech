import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BusStationEmployee } from '../employees/entities/bus-station-employee.entity';
import { LoginHistory } from './entities/login-history.entity';
import { AuthController } from './auth.controller';
import { LoginHistoryController } from './controllers/login-history.controller';
import { AuthService } from './auth.service';
import { LoginHistoryService } from './services/login-history.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiKeyGuard } from './guards/api-key.guard';
import { JwtOrApiKeyGuard } from './guards/jwt-or-api-key.guard';
import { RolesGuard } from './guards/roles.guard';
import { FleetPermissionGuard } from './guards/fleet-permission.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([BusStationEmployee, LoginHistory]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'defaultSecret',
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, LoginHistoryController],
  providers: [
    AuthService,
    LoginHistoryService,
    LocalStrategy,
    JwtStrategy,
    JwtAuthGuard,
    ApiKeyGuard,
    JwtOrApiKeyGuard,
    RolesGuard,
    FleetPermissionGuard,
  ],
  exports: [
    AuthService,
    LoginHistoryService,
    JwtAuthGuard,
    ApiKeyGuard,
    JwtOrApiKeyGuard,
    RolesGuard,
    FleetPermissionGuard,
    JwtModule,
  ],
})
export class AuthModule {}
