import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsUUID, IsOptional } from 'class-validator';

export class BulkAssignDevicesDto {
  @ApiPropertyOptional({
    description: 'Array of encoding device IDs to assign to the area',
    example: ['device-uuid-1', 'device-uuid-2'],
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  encoding_device_ids?: string[];

  @ApiPropertyOptional({
    description: 'Array of camera IDs to assign to the area',
    example: ['camera-uuid-1', 'camera-uuid-2'],
    type: [String],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  camera_ids?: string[];
}
