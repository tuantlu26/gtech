import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FileService } from './services/file.service';
import { MinioConfigService } from './config/minio.config';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [MinioConfigService, FileService],
  exports: [MinioConfigService, FileService],
})
export class SharedModule {}
