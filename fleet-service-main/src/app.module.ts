import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getDatabaseConfig } from './config/database.config';
import { FleetModule } from './fleet/fleet.module';
import { AuthModule } from './auth/auth.module';
import { SharedModule } from './shared/shared.module';
import { BusModule } from './bus/bus.module';
import { BusScheduleModule } from './bus-schedule/bus-schedule.module';
import { BusDropOffModule } from './bus-dropoff/bus-dropoff.module';
import { OrderModule } from './order/order.module';
import { PlacesModule } from './places/places.module';
import { HealthModule } from './health/health.module';
import { EmployeesModule } from './employees/employees.module';
import { DevicesModule } from './devices/devices.module';
import { TicketModule } from './ticket/ticket.module';
import { IdentityClassificationModule } from './identity-classification/identity-classification.module';
import { VehicleModule } from './vehicle/vehicle.module';
import { LaneModule } from './lane/lane.module';
import { AdminModule } from './admin/admin.module';
import { ProxyModule } from './proxy/proxy.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getDatabaseConfig(configService),
    }),
    SharedModule,
    FleetModule,
    BusModule,
    BusScheduleModule,
    BusDropOffModule,
    OrderModule,
    AuthModule,
    PlacesModule,
    HealthModule,
    EmployeesModule,
    DevicesModule,
    TicketModule,
    IdentityClassificationModule,
    VehicleModule,
    LaneModule,
    AdminModule,
    ProxyModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
