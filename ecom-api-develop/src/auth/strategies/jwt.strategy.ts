import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, JwtPayload } from '../services/auth.service';
import { User } from '../entities/user.entity';
import { Admin } from '../entities/admin.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'your-secret-key'),
    });
  }

  async validate(payload: JwtPayload): Promise<User | Admin> {
    if (payload.is_admin) {
      const admin = await this.authService.validateAdmin(payload);
      if (!admin) {
        throw new UnauthorizedException('Invalid token or admin not found');
      }
      return admin;
    } else {
      const user = await this.authService.validateUser(payload);
      if (!user) {
        throw new UnauthorizedException('Invalid token or user not found');
      }
      return user;
    }
  }
}
