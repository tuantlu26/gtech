import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LaneService } from './lane.service';
import { LaneController } from './lane.controller';
import { Lane } from './entities/lane.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lane])],
  controllers: [LaneController],
  providers: [LaneService],
  exports: [LaneService],
})
export class LaneModule {}
