# Database Seeding

This document describes how to use the database seeding functionality in the Fleet Service application.

## Overview

The seeding system allows you to populate your database with initial data for development, testing, or production setup. Currently, the following entities can be seeded:

- **Bus Station Employees** - Creates initial employee accounts with different roles

## Employee Seed Data

The employee seeder creates 10 sample employees with the following roles:

- **1 Admin**: Full system access
- **3 Managers**: Can manage operations and view reports
- **6 Operators**: Can perform daily operations

### Default Credentials

All seeded employees use simple email patterns and passwords for development:

#### Admin Account
- **Email**: `admin@example.com`
- **Password**: `Admin123!`
- **Role**: Admin

#### Manager Accounts
- **Email**: `manager1@example.com`, `manager2@example.com`, `manager3@example.com`
- **Password**: `Manager123!`
- **Role**: Manager

#### Operator Accounts
- **Email**: `operator1@example.com`, `operator2@example.com`, `operator3@example.com`, etc.
- **Password**: `Operator123!`
- **Role**: Operator

## Running Seeds

### Method 1: Using npm script (Recommended)

```bash
npm run seed
```

This command will:
1. Connect to the database using your environment configuration
2. Run all available seeders
3. Skip seeding if data already exists
4. Display progress and results

### Method 2: Using TypeScript directly

```bash
npx ts-node -r tsconfig-paths/register src/database/cli/seed.ts
```

### Method 3: Using the NestJS service (Programmatic)

You can also use the `DatabaseSeederService` within your NestJS application:

```typescript
import { DatabaseSeederService } from './database/database-seeder.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly seederService: DatabaseSeederService) {}

  @Post('seed')
  async seedDatabase() {
    await this.seederService.seedDatabase();
    return { message: 'Database seeded successfully' };
  }
}
```

## Environment Variables

Make sure you have the following environment variables configured:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=fleet_management_db
DATABASE_SYNC=false
DATABASE_LOGGING=false
```

## Adding New Seeds

To add a new seeder:

1. Create a new seed file in `src/database/seeds/`
2. Implement the seeder class with a static `run` method
3. Add the seeder to the `DatabaseSeeder` class in `src/database/seeds/index.ts`

Example:

```typescript
// src/database/seeds/my-entity.seed.ts
import { DataSource } from 'typeorm';
import { MyEntity } from '../../my-module/entities/my-entity.entity';

export class MyEntitySeeder {
  public static async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(MyEntity);

    // Check if data already exists
    const existingData = await repository.count();
    if (existingData > 0) {
      console.log('MyEntity data already exists. Skipping seed.');
      return;
    }

    // Create seed data
    const seedData = [
      { name: 'Sample 1' },
      { name: 'Sample 2' },
    ];

    await repository.save(seedData);
    console.log(`✓ Seeded ${seedData.length} MyEntity records`);
  }
}
```

## Security Notes

⚠️ **Important**: The seeded passwords are for development purposes only. In production:

1. Use strong, unique passwords
2. Force users to change passwords on first login
3. Consider using environment variables for sensitive data
4. Review and customize the seed data before running in production

## Troubleshooting

### Connection Issues
- Verify database is running
- Check environment variables
- Ensure database exists

### Permission Issues
- Verify database user has necessary permissions
- Check if the user can create/modify tables

### Data Already Exists
The seeders are designed to skip execution if data already exists. To re-seed:
1. Clear the existing data from the relevant tables
2. Run the seed command again