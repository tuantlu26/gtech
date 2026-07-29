import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getDatabaseConfig } from './config/database.config';
import { PlacesModule } from './places/places.module';
import { SeedDataModule } from './data/seed-data.module';
import { AuthModule } from './auth/auth.module';
import { FoodCourtModule } from './food-court/food-court.module';
import { BookingModule } from './booking/booking.module';
import { HealthModule } from './health/health.module';
import { BidvWebhookLogsModule } from './bidv-webhook-logs/bidv-webhook-logs.module';
import { AdminOrdersModule } from './shared/admin-orders.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        getDatabaseConfig(configService),
      inject: [ConfigService],
    }),
    SharedModule,
    AuthModule,
    PlacesModule,
    SeedDataModule,
    FoodCourtModule,
    BookingModule,
    HealthModule,
    BidvWebhookLogsModule,
    AdminOrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
