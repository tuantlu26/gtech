# Database Seeding Guide

This project includes comprehensive database seeding functionality to populate all entities with Vietnamese sample data.

## Overview

The seeding system creates realistic Vietnamese data for:
- **Places** (875 records) - Vietnamese provinces, cities, and districts
- **Fleets** (50+ records) - Vietnamese bus companies
- **Buses** (60+ records) - Various bus types with Vietnamese license plates
- **Bus Schedules** (80+ records) - Departure schedules from major cities
- **Bus Dropoffs** (200+ records) - Multiple stops per schedule
- **Orders** (70+ records) - Customer orders with Vietnamese names
- **Tickets** (100+ records) - Individual tickets linked to orders and schedules

## Usage Methods

### 1. Command Line (Recommended)

Run the seeding script directly:

```bash
npm run seed
```

This will:
- Connect to your database
- Seed all entities in the correct order
- Display progress and final counts
- Handle errors gracefully

### 2. API Endpoints

Start the application and use the following endpoints:

#### Seed All Data
```http
POST /api/v1/seed/all
```

#### Clear All Data
```http
DELETE /api/v1/seed/all
```

#### Check Data Counts
```http
GET /api/v1/seed/status
```

### 3. Swagger Documentation

Visit `/api` when the application is running to see the interactive API documentation for seeding endpoints.

## Data Details

### Vietnamese Fleet Names
- Xe Khách Phương Trang
- Nhà xe Hoàng Long
- Xe Khách Thành Buởi
- And 17 more authentic Vietnamese bus company names

### Bus Types and Specifications
- **Chair Buses**: 35-50 seats, base price 150,000 VND
- **Bed Buses**: 20-28 seats, base price 200,000 VND
- **Limousine Buses**: 16-22 seats, base price 300,000 VND

### Vietnamese License Plates
Generated in authentic Vietnamese format: `[Number][Letter]-[3-digit number].[2-digit number]`
Example: `51B-123.45`

### Customer Data
- 52 authentic Vietnamese names
- Vietnamese phone numbers (090-099 prefixes)
- Realistic order amounts and statuses

### Geographic Data
- Based on real Vietnamese administrative divisions
- Major departure cities: Hanoi, Ho Chi Minh City, Da Nang, Hai Phong, Can Tho, Nha Trang, Vung Tau
- Realistic travel times and distances

## Safety Features

- **Idempotent**: Running multiple times won't create duplicates
- **Dependency-aware**: Seeds entities in correct order
- **Validation**: Ensures data integrity and relationships
- **Cleanup**: Provides clear all data functionality
- **Logging**: Detailed progress and error reporting

## Database Requirements

Ensure your database is configured and accessible before seeding:

1. Set up your database connection in environment variables
2. Run migrations if needed
3. Execute the seeding command

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check your database is running
   - Verify connection string in environment variables

2. **Permission Errors**
   - Ensure database user has CREATE, INSERT, DELETE permissions

3. **Memory Issues**
   - For large datasets, consider increasing Node.js memory limit:
     ```bash
     node --max-old-space-size=4096 dist/seed.js
     ```

### Logs

The seeding process provides detailed logs:
- 🌍 Places seeding
- 🚌 Fleet creation
- 🚐 Bus generation
- 📅 Schedule creation
- 📍 Dropoff setup
- 📋 Order generation
- 🎫 Ticket creation

## Development

To modify the seeding data:

1. Edit `src/data/seed-data.service.ts`
2. Update the Vietnamese data arrays
3. Modify generation logic as needed
4. Test with `npm run seed`

## Production Considerations

- Run seeding only once in production
- Consider using database migrations for production data
- Backup your database before seeding
- Monitor memory usage for large datasets