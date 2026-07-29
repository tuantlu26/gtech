import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Camera } from './entities/camera.entity';
import { DeviceArea } from '../device-area/entities/device-area.entity';
import { EncodingDevice } from '../encoding-device/entities/encoding-device.entity';
import { CameraService } from './services/camera.service';
import { StreamService } from './services/stream.service';
import { CameraController } from './controllers/camera.controller';
import { StreamController } from './controllers/stream.controller';
import { DeviceAreaModule } from '../device-area/device-area.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Camera, DeviceArea, EncodingDevice]),
    DeviceAreaModule,
  ],
  controllers: [CameraController, StreamController],
  providers: [CameraService, StreamService],
  exports: [CameraService, StreamService],
})
export class CameraStreamingModule {}
