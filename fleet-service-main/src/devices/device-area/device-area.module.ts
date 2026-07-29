import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceArea } from './entities/device-area.entity';
import { DeviceAreaSync } from './entities/device-area-sync.entity';
import { EncodingDevice } from '../encoding-device/entities/encoding-device.entity';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { DeviceAreaService } from './services/device-area.service';
import { AreaSyncService } from './services/area-sync.service';
import { DeviceAreaController } from './device-area.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DeviceArea,
      DeviceAreaSync,
      EncodingDevice,
      Camera,
    ]),
  ],
  controllers: [DeviceAreaController],
  providers: [DeviceAreaService, AreaSyncService],
  exports: [DeviceAreaService, AreaSyncService],
})
export class DeviceAreaModule {}
