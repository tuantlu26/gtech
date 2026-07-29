import { ApiProperty } from '@nestjs/swagger';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { Camera } from '../../camera-streaming/entities/camera.entity';

export class DeviceAreaWithDevicesResponseDto {
  @ApiProperty({
    description: 'Array of encoding devices in this area',
    type: [EncodingDevice],
  })
  encoding_devices: EncodingDevice[];

  @ApiProperty({
    description: 'Array of cameras in this area',
    type: [Camera],
  })
  cameras: Camera[];
}
