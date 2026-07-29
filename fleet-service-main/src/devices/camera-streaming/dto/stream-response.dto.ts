import { ApiProperty } from '@nestjs/swagger';

export class StreamResponseDto {
  @ApiProperty({
    description: 'HLS stream URL',
    example: '/hls/camera_213/index.m3u8',
  })
  streamUrl: string;

  @ApiProperty({
    description: 'Camera ID',
    example: 'camera_213',
  })
  cameraId: string;

  @ApiProperty({
    description: 'Whether stream is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Stream start time',
    example: '2023-12-01T12:00:00Z',
  })
  startTime: Date;
}
