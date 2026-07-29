import { ApiProperty } from '@nestjs/swagger';

export class ProxyResponseDto {
  @ApiProperty({
    description: 'The response data from the target server',
    example: { message: 'Success', data: [] },
  })
  data: any;

  @ApiProperty({
    description: 'HTTP status code from the target server',
    example: 200,
  })
  status: number;

  @ApiProperty({
    description: 'Response headers from the target server',
    example: { 'content-type': 'application/json' },
  })
  headers: Record<string, string>;
}

export class ProxyHealthResponseDto {
  @ApiProperty({
    description: 'Health check message',
    example: 'Proxy service is healthy',
  })
  message: string;

  @ApiProperty({
    description: 'Target URL being proxied to',
    example: 'http://localhost:3001',
  })
  targetUrl: string;

  @ApiProperty({
    description: 'Timestamp of the health check',
    example: '2024-01-01T00:00:00.000Z',
  })
  timestamp: string;
}
