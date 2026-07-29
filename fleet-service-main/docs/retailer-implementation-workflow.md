# Retailer Fleet Ticket System - Implementation Workflow

## Step-by-Step Implementation Guide

This document provides a practical, step-by-step workflow for implementing the retailer fleet ticket system. Follow these steps in order to ensure a smooth implementation.

## Prerequisites

- Node.js and npm installed
- Database connection configured
- Existing fleet-service project setup
- Understanding of TypeScript and NestJS

## Phase 1: Database Schema Implementation

### Step 1.1: Create Employee Fleet Assignment Entity

Create the new entity file:

```bash
mkdir -p src/employees/entities
touch src/employees/entities/employee-fleet-assignment.entity.ts
```

### Step 1.2: Update Existing Entities

Update the following files:
- `src/employees/entities/bus-station-employee.entity.ts`
- `src/fleet/entities/fleet.entity.ts`
- `src/order/entities/order.entity.ts`
- `src/ticket/entities/fleet-ticket.entity.ts`

### Step 1.3: Create Database Migration

```bash
# Generate migration
npm run migration:generate -- --name AddRetailerFleetSystem

# Review the generated migration file
# Edit if necessary, then run:
npm run migration:run
```

## Phase 2: Service Layer Implementation

### Step 2.1: Create Employee Fleet Service

```bash
mkdir -p src/employees/services
touch src/employees/services/employee-fleet.service.ts
```

### Step 2.2: Update Existing Services

Update these service files with user-based filtering:
- `src/bus-schedule/bus-schedule.service.ts`
- `src/places/places.service.ts`
- `src/order/order.service.ts`

### Step 2.3: Create DTOs for Fleet Assignment

```bash
mkdir -p src/employees/dto
touch src/employees/dto/assign-fleet.dto.ts
touch src/employees/dto/employee-fleet-response.dto.ts
```

## Phase 3: Authorization System

### Step 3.1: Create Fleet Permission Guard

```bash
touch src/auth/guards/fleet-permission.guard.ts
```

### Step 3.2: Create Fleet Access Decorator

```bash
touch src/auth/decorators/fleet-access.decorator.ts
```

### Step 3.3: Update Auth Module

Update `src/auth/auth.module.ts` to include new guards and services.

## Phase 4: API Layer Implementation

### Step 4.1: Create Employee Fleet Controller

```bash
mkdir -p src/employees/controllers
touch src/employees/controllers/employee-fleet.controller.ts
```

### Step 4.2: Update Existing Controllers

Modify these controllers to include fleet access controls:
- `src/bus-schedule/bus-schedule.controller.ts`
- `src/places/places.controller.ts`
- `src/order/order.controller.ts`

## Phase 5: Module Configuration

### Step 5.1: Update Employee Module

Update `src/employees/employees.module.ts` to include:
- New EmployeeFleetService
- New EmployeeFleetController
- New EmployeeFleetAssignment entity

### Step 5.2: Update Other Modules

Update the following modules to import necessary dependencies:
- `src/bus-schedule/bus-schedule.module.ts`
- `src/places/places.module.ts`
- `src/order/order.module.ts`

## Phase 6: Testing Implementation

### Step 6.1: Unit Tests

Create test files:
```bash
touch src/employees/services/employee-fleet.service.spec.ts
touch src/employees/controllers/employee-fleet.controller.spec.ts
touch src/auth/guards/fleet-permission.guard.spec.ts
```

### Step 6.2: Update Existing Tests

Update existing test files to account for new functionality:
- `src/bus-schedule/bus-schedule.service.spec.ts`
- `src/places/places.service.spec.ts`
- `src/order/order.service.spec.ts`

### Step 6.3: Integration Tests

Create integration test files:
```bash
touch test/retailer-fleet-system.e2e-spec.ts
```

## Phase 7: Data Seeding and Migration

### Step 7.1: Create Fleet Assignment Seeder

```bash
touch src/database/seeds/employee-fleet-assignment.seed.ts
```

### Step 7.2: Update Database Seeder

Update `src/database/database-seeder.service.ts` to include fleet assignment seeding.

## Testing Scenarios

### Scenario 1: Retailer Fleet Assignment

1. Create a retailer user
2. Assign retailer to a specific fleet
3. Test that retailer can only see schedules for their assigned fleet
4. Test that retailer cannot access other fleets' data

### Scenario 2: Official Employee Access

1. Login as ADMIN/MANAGER/OPERATOR
2. Test that they can see all fleets' schedules
3. Test that they can create orders for any fleet
4. Verify issuer information is tracked correctly

### Scenario 3: Order Creation with Issuer Tracking

1. Create order as retailer
2. Verify issuer employee and fleet information is saved
3. Create order as official employee
4. Verify proper issuer tracking

## API Testing Endpoints

Use these endpoints to test the new functionality:

### Fleet Assignment Management
```http
# Assign employee to fleet
POST /v1/employees/fleet-assignments/{{employeeId}}/fleets/{{fleetId}}

# Get employee's fleets
GET /v1/employees/fleet-assignments/{{employeeId}}/fleets

# Remove employee from fleet
DELETE /v1/employees/fleet-assignments/{{employeeId}}/fleets/{{fleetId}}
```

### Filtered Data Access
```http
# Search schedules (filtered by user's fleet access)
GET /v1/bus-schedules/search?fromPlaceId=1&toPlaceId=2&numTickets=1&departureDate=2024-12-26

# Get places with schedules (filtered by user's fleet access)
GET /v1/places/with-schedules?departureDate=2024-12-26
```

### Order Creation with Issuer Tracking
```http
# Create order (with automatic issuer information)
POST /v1/orders
Content-Type: application/json

{
  "customer_name": "John Doe",
  "customer_phone": "0901234567",
  "total_amount": 150000,
  "tickets": [...]
}
```

## Common Issues and Solutions

### Issue 1: Migration Fails
**Solution**: Check database connection and ensure all referenced tables exist.

### Issue 2: Fleet Assignment Not Working
**Solution**: Verify that the many-to-many relationship is properly configured and seeded.

### Issue 3: Retailer Sees All Fleets
**Solution**: Check that FleetPermissionGuard is properly applied and fleet filtering logic is correct.

### Issue 4: Issuer Information Not Saved
**Solution**: Verify that the user context is properly passed to the service layer.

## Performance Optimization Tips

1. **Index Optimization**: Ensure proper database indexes are created for fleet assignments
2. **Query Optimization**: Use efficient joins and filtering in database queries
3. **Caching**: Consider caching user fleet assignments for frequently accessed data
4. **Pagination**: Implement proper pagination for large datasets

## Security Checklist

- [ ] Retailers cannot access fleets they're not assigned to
- [ ] Fleet assignment changes require proper authorization
- [ ] Issuer information is automatically set (not user-provided)
- [ ] All API endpoints are properly protected with guards
- [ ] Database queries include proper filtering by fleet access

## Deployment Checklist

- [ ] Database migrations are tested and ready
- [ ] All tests pass (unit, integration, e2e)
- [ ] API documentation is updated
- [ ] Environment variables are configured
- [ ] Monitoring and logging are setup for new features
- [ ] Rollback plan is prepared and tested

## Monitoring and Maintenance

After deployment, monitor these metrics:
- Fleet assignment query performance
- Order creation success rates by user type
- API response times for filtered endpoints
- Error rates for authorization failures

Set up alerts for:
- High error rates in fleet permission checks
- Slow queries on fleet assignment tables
- Unauthorized access attempts

---

This workflow provides a practical guide for implementing the retailer fleet ticket system. Follow each step carefully and test thoroughly at each phase to ensure a successful implementation.