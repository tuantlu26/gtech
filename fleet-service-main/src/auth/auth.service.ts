import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import * as bcrypt from 'bcrypt';
import { BusStationEmployee } from '../employees/entities/bus-station-employee.entity';
import { SignInDto } from './models/sign-in.dto';
import { AuthResponseDto } from './models/auth-response.dto';
import { JwtPayload } from './strategies/jwt.strategy';
import { LoginHistoryService } from './services/login-history.service';

/**
 * Service responsible for authentication operations
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(BusStationEmployee)
    private employeeRepository: Repository<BusStationEmployee>,
    private jwtService: JwtService,
    private loginHistoryService: LoginHistoryService,
  ) {}

  /**
   * Validates user credentials
   */
  async validateUser(
    email: string,
    password: string,
  ): Promise<BusStationEmployee | null> {
    const user = await this.employeeRepository.findOne({
      where: { email, isActive: true },
    });

    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      return user;
    }
    return null;
  }

  /**
   * Signs in a user and returns JWT token with user information
   */
  async signIn(
    signInDto: SignInDto,
    request: Request,
  ): Promise<AuthResponseDto> {
    const user = await this.validateUser(signInDto.email, signInDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Record login history
    await this.loginHistoryService.recordLogin(user.id, request);

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        employeeId: user.employeeId,
      },
    };
  }
}
