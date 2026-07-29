import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for login history response
 */
export class LoginHistoryResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the login record',
    example: 'login-uuid',
  })
  id: string;

  @ApiProperty({
    description: 'User ID who logged in',
    example: 'user-uuid',
  })
  userId: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  userFullName: string;

  @ApiProperty({
    description: 'User email',
    example: 'john.doe@example.com',
  })
  userEmail: string;

  @ApiProperty({
    description: 'Login timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  loginTime: Date;

  @ApiProperty({
    description: 'IP address of the login',
    example: '192.168.1.1',
    required: false,
  })
  ipAddress?: string;

  @ApiProperty({
    description: 'User agent string',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    required: false,
  })
  userAgent?: string;

  @ApiProperty({
    description: 'Device type',
    example: 'desktop',
    required: false,
  })
  device?: string;

  @ApiProperty({
    description: 'Browser name',
    example: 'Chrome',
    required: false,
  })
  browser?: string;

  @ApiProperty({
    description: 'Operating system',
    example: 'Windows 10',
    required: false,
  })
  operatingSystem?: string;

  @ApiProperty({
    description: 'Whether the login was from a mobile device',
    example: false,
  })
  isMobile: boolean;

  @ApiProperty({
    description: 'Geographic location (if available)',
    example: 'New York, US',
    required: false,
  })
  location?: string;

  @ApiProperty({
    description: 'Record creation timestamp',
    example: '2024-01-15T10:30:00.000Z',
  })
  createdAt: Date;
}

/**
 * DTO for paginated login history response
 */
export class PaginatedLoginHistoryResponseDto {
  @ApiProperty({
    description: 'Array of login history records',
    type: [LoginHistoryResponseDto],
  })
  data: LoginHistoryResponseDto[];

  @ApiProperty({
    description: 'Total number of records',
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 10,
  })
  totalPages: number;
}
