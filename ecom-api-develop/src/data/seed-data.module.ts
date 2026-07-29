import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedDataService } from './seed-data.service';
import { SeedDataController } from './seed-data.controller';
import { Place } from '../places/entities/place.entity';
import { FoodCourtTable } from '../food-court/entities/food-court-table.entity';
import { Merchant } from '../food-court/entities/merchant.entity';
import { FoodItem } from '../food-court/entities/food-item.entity';
import { Admin } from '../auth/entities/admin.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Place,
      FoodCourtTable,
      Merchant,
      FoodItem,
      Admin,
    ]),
  ],
  controllers: [SeedDataController],
  providers: [SeedDataService],
  exports: [SeedDataService],
})
export class SeedDataModule {}
