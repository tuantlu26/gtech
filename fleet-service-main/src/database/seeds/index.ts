import { DataSource } from 'typeorm';
import { BusStationEmployeeSeeder } from './bus-station-employee.seed';

export class DatabaseSeeder {
  public static async run(dataSource: DataSource): Promise<void> {
    console.log('🌱 Starting database seeding...');

    try {
      await BusStationEmployeeSeeder.run(dataSource);
      console.log('✅ Database seeding completed successfully');
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
      throw error;
    }
  }
}
