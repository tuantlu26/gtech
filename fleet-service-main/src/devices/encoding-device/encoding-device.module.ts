import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EncodingDeviceService } from './encoding-device.service';
import { EncodingDeviceController } from './encoding-device.controller';
import { EncodingDevice } from './entities/encoding-device.entity';
import { DeviceArea } from '../device-area/entities/device-area.entity';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { HikvisionConnector } from '../connectors/hikvision/hikvision.connector';
import { DeviceAreaService } from '../device-area/services/device-area.service';

@Module({
  imports: [TypeOrmModule.forFeature([EncodingDevice, DeviceArea, Camera])],
  controllers: [EncodingDeviceController],
  providers: [EncodingDeviceService, HikvisionConnector, DeviceAreaService],
  exports: [EncodingDeviceService],
})
export class EncodingDeviceModule {}
