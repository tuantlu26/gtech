import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileService } from './services/file.service';
import { HttpClientService } from './services/http-client.service';
import { CircuitBreakerService } from './services/circuit-breaker.service';
import { RetryService } from './services/retry.service';
import { MicroserviceClientService } from './services/microservice-client.service';
import { MicroserviceConfigService } from './services/microservice-config.service';
// TransportMicroserviceService removed - functionality merged into MicroserviceClientService
import { QrExpirationCronService } from './services/qr-expiration-cron.service';
// FleetServiceClient removed - using MicroserviceClientService instead
import { BusOrder } from '../booking/entities/bus-order.entity';
import { FoodOrder } from '../food-court/entities/food-order.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([BusOrder, FoodOrder]),
    forwardRef(() =>
      import('../booking/booking.module').then((m) => m.BookingModule),
    ),
    forwardRef(() =>
      import('../food-court/food-court.module').then((m) => m.FoodCourtModule),
    ),
  ],
  providers: [
    FileService,
    HttpClientService,
    CircuitBreakerService,
    RetryService,
    MicroserviceClientService,
    MicroserviceConfigService,
    // TransportMicroserviceService removed - merged into MicroserviceClientService
    QrExpirationCronService,
    // FleetServiceClient removed - using MicroserviceClientService instead
  ],
  exports: [
    FileService,
    HttpClientService,
    CircuitBreakerService,
    RetryService,
    MicroserviceClientService,
    MicroserviceConfigService,
    // TransportMicroserviceService removed - merged into MicroserviceClientService
    QrExpirationCronService,
    // FleetServiceClient removed - using MicroserviceClientService instead
  ],
})
export class SharedModule {}
