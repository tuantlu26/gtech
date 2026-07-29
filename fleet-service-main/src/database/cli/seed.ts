import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { DatabaseSeeder } from '../seeds';
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';
import { EmployeeFleetAssignment } from '../../employees/entities/employee-fleet-assignment.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { Place } from '../../places/entities/place.entity';
import { Bus } from '../../bus/entities/bus.entity';
import { BusSchedule } from '../../bus-schedule/entities/bus-schedule.entity';
import { BusDropOff } from '../../bus-dropoff/entities/bus-dropoff.entity';
import { Order } from '../../order/entities/order.entity';
import { FleetTicket } from '../../ticket/entities/fleet-ticket.entity';

async function runSeeds(): Promise<void> {
  console.log('🚀 Fleet Service Database Seeder');

  const configService = new ConfigService();

  const dataSourceOptions: DataSourceOptions = {
    type: 'postgres',
    host: configService.get<string>('DATABASE_HOST', 'localhost'),
    port: configService.get<number>('DATABASE_PORT', 5432),
    username: configService.get<string>('DATABASE_USERNAME', 'postgres'),
    password: configService.get<string>('DATABASE_PASSWORD', 'password'),
    database: configService.get<string>('DATABASE_NAME', 'fleet_management_db'),
    entities: [
      BusStationEmployee,
      EmployeeFleetAssignment,
      Fleet,
      Bus,
      BusSchedule,
      BusDropOff,
      Place,
      Order,
      FleetTicket,
    ],
    synchronize: configService.get<boolean>('DATABASE_SYNC', false),
    logging: configService.get<boolean>('DATABASE_LOGGING', false),
  };

  const dataSource = new DataSource(dataSourceOptions);

  try {
    console.log('📡 Connecting to database...');
    await dataSource.initialize();
    console.log('✅ Database connection established');

    await DatabaseSeeder.run(dataSource);
  } catch (error) {
    console.error('❌ Seeding process failed:', error);
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('🔐 Database connection closed');
    }
  }

  console.log('🎉 Seeding process completed!');
  process.exit(0);
}

if (require.main === module) {
  runSeeds();
}
