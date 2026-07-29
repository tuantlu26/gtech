import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOptionsWhere } from 'typeorm';
import { Request } from 'express';
import { LoginHistory } from '../entities/login-history.entity';
import { LoginHistoryQueryDto } from '../dto/login-history-query.dto';
import {
  LoginHistoryResponseDto,
  PaginatedLoginHistoryResponseDto,
} from '../dto/login-history-response.dto';

/**
 * Service responsible for managing user login history
 */
@Injectable()
export class LoginHistoryService {
  constructor(
    @InjectRepository(LoginHistory)
    private loginHistoryRepository: Repository<LoginHistory>,
  ) {}

  /**
   * Records a user login event with device and location information
   */
  async recordLogin(userId: string, request: Request): Promise<void> {
    const userAgent = request.headers['user-agent'] || '';
    const ipAddress = this.extractIpAddress(request);
    const deviceInfo = this.parseUserAgent(userAgent);

    const loginRecord = this.loginHistoryRepository.create({
      userId,
      loginTime: new Date(),
      ipAddress,
      userAgent,
      device: deviceInfo.device,
      browser: deviceInfo.browser,
      operatingSystem: deviceInfo.os,
      isMobile: deviceInfo.isMobile,
    });

    await this.loginHistoryRepository.save(loginRecord);
  }

  /**
   * Retrieves paginated login history with optional filtering
   */
  async getLoginHistory(
    query: LoginHistoryQueryDto,
  ): Promise<PaginatedLoginHistoryResponseDto> {
    const {
      page = 1,
      limit = 10,
      userId,
      startDate,
      endDate,
      ipAddress,
      device,
    } = query;

    const skip = (page - 1) * limit;
    const where: FindOptionsWhere<LoginHistory> = {};

    if (userId) {
      where.userId = userId;
    }

    if (startDate || endDate) {
      where.loginTime = Between(
        startDate ? new Date(startDate) : new Date('1970-01-01'),
        endDate ? new Date(endDate) : new Date(),
      );
    }

    if (ipAddress) {
      where.ipAddress = ipAddress;
    }

    if (device) {
      where.device = device;
    }

    const [records, total] = await this.loginHistoryRepository.findAndCount({
      where,
      relations: ['user'],
      order: { loginTime: 'DESC' },
      skip,
      take: limit,
    });

    const data: LoginHistoryResponseDto[] = records.map((record) => ({
      id: record.id,
      userId: record.userId,
      userFullName: record.user.fullName,
      userEmail: record.user.email,
      loginTime: record.loginTime,
      ipAddress: record.ipAddress,
      userAgent: record.userAgent,
      device: record.device,
      browser: record.browser,
      operatingSystem: record.operatingSystem,
      isMobile: record.isMobile,
      location: record.location,
      createdAt: record.createdAt,
    }));

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Gets login history for a specific user
   */
  async getUserLoginHistory(
    userId: string,
    query: Omit<LoginHistoryQueryDto, 'userId'>,
  ): Promise<PaginatedLoginHistoryResponseDto> {
    return this.getLoginHistory({ ...query, userId });
  }

  /**
   * Extracts IP address from request, considering proxies
   */
  private extractIpAddress(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'] as string;
    const realIp = request.headers['x-real-ip'] as string;

    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    if (realIp) {
      return realIp;
    }

    return (
      request.connection.remoteAddress || request.socket.remoteAddress || ''
    );
  }

  /**
   * Parses user agent string to extract device information
   */
  private parseUserAgent(userAgent: string): {
    device: string;
    browser: string;
    os: string;
    isMobile: boolean;
  } {
    const ua = userAgent.toLowerCase();

    // Detect device type
    const isMobile =
      /mobile|android|iphone|ipad|tablet|blackberry|windows phone/.test(ua);
    let device = 'desktop';

    if (/tablet|ipad/.test(ua)) {
      device = 'tablet';
    } else if (isMobile) {
      device = 'mobile';
    }

    // Detect browser
    let browser = 'unknown';
    if (/chrome/.test(ua) && !/edge/.test(ua)) {
      browser = 'Chrome';
    } else if (/firefox/.test(ua)) {
      browser = 'Firefox';
    } else if (/safari/.test(ua) && !/chrome/.test(ua)) {
      browser = 'Safari';
    } else if (/edge/.test(ua)) {
      browser = 'Edge';
    } else if (/msie|trident/.test(ua)) {
      browser = 'Internet Explorer';
    }

    // Detect operating system
    let os = 'unknown';
    if (/windows nt 10/.test(ua)) {
      os = 'Windows 10';
    } else if (/windows nt 6.3/.test(ua)) {
      os = 'Windows 8.1';
    } else if (/windows nt 6.2/.test(ua)) {
      os = 'Windows 8';
    } else if (/windows nt 6.1/.test(ua)) {
      os = 'Windows 7';
    } else if (/windows/.test(ua)) {
      os = 'Windows';
    } else if (/macintosh|mac os x/.test(ua)) {
      os = 'macOS';
    } else if (/linux/.test(ua)) {
      os = 'Linux';
    } else if (/android/.test(ua)) {
      os = 'Android';
    } else if (/iphone|ipad|ipod/.test(ua)) {
      os = 'iOS';
    }

    return {
      device,
      browser,
      os,
      isMobile,
    };
  }
}
