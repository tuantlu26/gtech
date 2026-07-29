import { ApiProperty } from '@nestjs/swagger';
import { EncodingDevice } from '../entities/encoding-device.entity';

export class EncodingDeviceWithCameraCountResponseDto extends EncodingDevice {
  @ApiProperty({
    description: 'Number of cameras assigned to this encoding device',
    example: 5,
  })
  camera_count: number;
}

export interface PaginatedEncodingDeviceResponse {
  data: EncodingDeviceWithCameraCountResponseDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
