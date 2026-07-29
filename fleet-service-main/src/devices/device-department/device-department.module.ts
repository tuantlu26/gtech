import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceDepartment } from './entities/device-department.entity';
import { DeviceDepartmentService } from './device-department.service';
import { DeviceDepartmentController } from './device-department.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceDepartment])],
  controllers: [DeviceDepartmentController],
  providers: [DeviceDepartmentService],
  exports: [DeviceDepartmentService],
})
export class DeviceDepartmentModule {}
