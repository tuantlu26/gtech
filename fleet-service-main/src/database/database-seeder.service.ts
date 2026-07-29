import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { DatabaseSeeder } from './seeds';

@Injectable()
export class DatabaseSeederService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async seedDatabase(): Promise<void> {
    await DatabaseSeeder.run(this.dataSource);
  }
}
