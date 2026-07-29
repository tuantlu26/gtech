import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BidvOpenApiService } from './bidv-openapi.service';

@Module({
  imports: [ConfigModule],
  providers: [BidvOpenApiService],
  exports: [BidvOpenApiService],
})
export class BidvOpenApiModule {}
