import { Controller, Post, Delete, Get, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SeedDataService } from './seed-data.service';

@ApiTags('Data Seeding')
@Controller({
  path: 'seed',
  version: '1',
})
export class SeedDataController {
  private readonly logger = new Logger(SeedDataController.name);

  constructor(private readonly seedDataService: SeedDataService) {}

  @Post('all')
  @ApiOperation({
    summary: 'Seed all data',
    description:
      'Seeds all entities with Vietnamese sample data (at least 50 records each)',
  })
  @ApiResponse({
    status: 201,
    description: 'Data seeded successfully',
  })
  async seedAllData(): Promise<{
    message: string;
    counts: { [key: string]: number };
  }> {
    this.logger.log('Received request to seed all data');

    await this.seedDataService.seedAllData();
    const counts = await this.seedDataService.getDataCounts();

    return {
      message: 'All data seeded successfully',
      counts,
    };
  }

  @Delete('all')
  @ApiOperation({
    summary: 'Clear all data',
    description: 'Clears all seeded data from the database',
  })
  @ApiResponse({
    status: 200,
    description: 'All data cleared successfully',
  })
  async clearAllData(): Promise<{ message: string }> {
    this.logger.log('Received request to clear all data');

    await this.seedDataService.clearAllData();

    return {
      message: 'All data cleared successfully',
    };
  }

  @Get('status')
  @ApiOperation({
    summary: 'Get data counts',
    description: 'Returns the current count of records in each table',
  })
  @ApiResponse({
    status: 200,
    description: 'Data counts retrieved successfully',
  })
  async getDataCounts(): Promise<{ counts: { [key: string]: number } }> {
    this.logger.log('Received request to get data counts');

    const counts = await this.seedDataService.getDataCounts();

    return { counts };
  }

  @Post('regenerate-dropoffs')
  @ApiOperation({
    summary: 'Regenerate bus dropoffs',
    description:
      'Clears existing dropoffs, tickets, and orders, then generates ~2000 new dropoffs',
  })
  @ApiResponse({
    status: 201,
    description: 'Bus dropoffs regenerated successfully',
  })
  async regenerateDropoffs(): Promise<{
    message: string;
    counts: { [key: string]: number };
  }> {
    this.logger.log('Received request to regenerate bus dropoffs');

    // Clear existing dropoffs and dependent data
    await this.seedDataService.clearDropoffsAndTickets();

    // Regenerate dropoffs with the new logic
    await this.seedDataService.seedAllData();

    const counts = await this.seedDataService.getDataCounts();

    return {
      message: 'Bus dropoffs regenerated successfully with ~2000 records',
      counts,
    };
  }

  @Post('admin-users')
  @ApiOperation({
    summary: 'Seed admin users only',
    description:
      'Seeds admin users with different roles (Super Admin, Admin, Moderator)',
  })
  @ApiResponse({
    status: 201,
    description: 'Admin users seeded successfully',
  })
  async seedAdminUsers(): Promise<{
    message: string;
    count: number;
  }> {
    this.logger.log('Received request to seed admin users');

    const admins = await this.seedDataService.seedAdminUsers();

    return {
      message: 'Admin users seeded successfully',
      count: admins.length,
    };
  }

  @Delete('admin-users')
  @ApiOperation({
    summary: 'Clear admin users',
    description: 'Clears all admin users from the database',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin users cleared successfully',
  })
  async clearAdminUsers(): Promise<{ message: string }> {
    this.logger.log('Received request to clear admin users');

    await this.seedDataService.clearAdminData();

    return {
      message: 'Admin users cleared successfully',
    };
  }
}
