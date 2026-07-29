import { Module } from '@nestjs/common';
import { DeviceAreaModule } from './device-area/device-area.module';
import { EncodingDeviceModule } from './encoding-device/encoding-device.module';
import { DeviceDepartmentModule } from './device-department/device-department.module';
import { CameraStreamingModule } from './camera-streaming/camera-streaming.module';

@Module({
  imports: [
    DeviceAreaModule,
    EncodingDeviceModule,
    DeviceDepartmentModule,
    CameraStreamingModule,
  ],
  exports: [
    DeviceAreaModule,
    EncodingDeviceModule,
    DeviceDepartmentModule,
    CameraStreamingModule,
  ],
})
export class DevicesModule {}
