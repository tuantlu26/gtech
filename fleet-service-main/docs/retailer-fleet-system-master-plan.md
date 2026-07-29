# Retailer Fleet Ticket System - Master Implementation Plan

> **Version**: 1.0
> **Last Updated**: December 2024
> **Status**: Implementation Ready

## 📋 Project Context & Overview

### Business Problem
Current system allows only bus station employees to sell tickets. We need to enable retailers to sell fleet tickets with proper access control and tracking.

### Business Requirements
1. **Fleet Assignment**: Assign users to specific fleets for selling permissions
2. **Data Filtering**: Users only see schedules/places for their assigned fleets
3. **Issuer Tracking**: Track which fleet and user issued each order/ticket
4. **Official Override**: Bus station employees can sell tickets for all fleets

### Technology Stack
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT tokens
- **Authorization**: Role-based access control

### Current System State
```
BusStationEmployee (ADMIN/MANAGER/OPERATOR) → Full Fleet Access
Fleet → Bus → BusSchedule → Order/FleetTicket
```

### Target System Architecture
```
BusStationEmployee (RETAILER) → EmployeeFleetAssignment → Limited Fleet Access
BusStationEmployee (ADMIN/MANAGER/OPERATOR) → Full Fleet Access
Order/FleetTicket → Issuer Tracking (Employee + Fleet)
```

## 🏗️ Implementation Phases

### Phase Overview
- **Phase 1**: Database Schema & Entities (2-3 days)
- **Phase 2**: Service Layer Implementation (3-4 days)
- **Phase 3**: Authorization System (1-2 days)
- **Phase 4**: API Layer Updates (2-3 days)
- **Phase 5**: Testing & Validation (2-3 days)
- **Phase 6**: Deployment & Migration (1 day)

---

## 📊 PHASE 1: Database Schema Implementation

### 1.1 New Entity: Employee Fleet Assignment

**File Path**: `src/employees/entities/employee-fleet-assignment.entity.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BusStationEmployee } from './bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';

@Entity('employee_fleet_assignments')
@Index(['employee_id', 'fleet_id'], { unique: true })
export class EmployeeFleetAssignment {
  @ApiProperty({ description: 'Unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Employee ID' })
  @Column({ name: 'employee_id' })
  employee_id: string;

  @ApiProperty({ description: 'Fleet ID' })
  @Column({ name: 'fleet_id' })
  fleet_id: string;

  @ApiProperty({ description: 'Whether the assignment is active' })
  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => BusStationEmployee, (employee) => employee.fleet_assignments)
  @JoinColumn({ name: 'employee_id' })
  employee: BusStationEmployee;

  @ManyToOne(() => Fleet, (fleet) => fleet.employee_assignments)
  @JoinColumn({ name: 'fleet_id' })
  fleet: Fleet;
}
```

### 1.2 Entity Updates Required

#### BusStationEmployee Entity
**File**: `src/employees/entities/bus-station-employee.entity.ts`

**Changes**:
```typescript
// Add import
import { EmployeeFleetAssignment } from './employee-fleet-assignment.entity';

// Update enum
export enum EmployeeRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator',
  RETAILER = 'retailer', // ← ADD THIS
}

// Add relationship
@OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.employee)
fleet_assignments: EmployeeFleetAssignment[];
```

#### Fleet Entity
**File**: `src/fleet/entities/fleet.entity.ts`

**Changes**:
```typescript
// Add import
import { EmployeeFleetAssignment } from '../../employees/entities/employee-fleet-assignment.entity';

// Add relationship
@OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.fleet)
employee_assignments: EmployeeFleetAssignment[];
```

#### Order Entity
**File**: `src/order/entities/order.entity.ts`

**Changes**:
```typescript
// Add imports
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';

// Add issuer tracking
@ApiPropertyOptional({ description: 'Employee who issued this order' })
@Column({ nullable: true, name: 'issued_by_employee_id' })
issued_by_employee_id?: string;

@ApiPropertyOptional({ description: 'Fleet that issued this order' })
@Column({ nullable: true, name: 'issued_by_fleet_id' })
issued_by_fleet_id?: string;

@ApiPropertyOptional({ type: () => BusStationEmployee })
@ManyToOne(() => BusStationEmployee)
@JoinColumn({ name: 'issued_by_employee_id' })
issued_by_employee?: BusStationEmployee;

@ApiPropertyOptional({ type: () => Fleet })
@ManyToOne(() => Fleet)
@JoinColumn({ name: 'issued_by_fleet_id' })
issued_by_fleet?: Fleet;
```

#### FleetTicket Entity
**File**: `src/ticket/entities/fleet-ticket.entity.ts`

**Changes**: Same issuer tracking fields as Order entity above

### 1.3 Database Migration

**Generate Migration**:
```bash
npm run typeorm:generate-migration -- --name=AddRetailerFleetSystem
```

**Expected Migration SQL**:
```sql
-- Add new role to enum
ALTER TYPE employeerole ADD VALUE 'retailer';

-- Create employee_fleet_assignments table
CREATE TABLE employee_fleet_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES bus_station_employees(id) ON DELETE CASCADE,
  fleet_id UUID NOT NULL REFERENCES fleets(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(employee_id, fleet_id)
);

-- Add issuer columns
ALTER TABLE orders ADD COLUMN issued_by_employee_id UUID REFERENCES bus_station_employees(id);
ALTER TABLE orders ADD COLUMN issued_by_fleet_id UUID REFERENCES fleets(id);
ALTER TABLE fleet_tickets ADD COLUMN issued_by_employee_id UUID REFERENCES bus_station_employees(id);
ALTER TABLE fleet_tickets ADD COLUMN issued_by_fleet_id UUID REFERENCES fleets(id);

-- Create performance indexes
CREATE INDEX idx_employee_fleet_assignments_employee_id ON employee_fleet_assignments(employee_id);
CREATE INDEX idx_employee_fleet_assignments_fleet_id ON employee_fleet_assignments(fleet_id);
CREATE INDEX idx_orders_issued_by_employee ON orders(issued_by_employee_id);
CREATE INDEX idx_orders_issued_by_fleet ON orders(issued_by_fleet_id);
CREATE INDEX idx_fleet_tickets_issued_by_employee ON fleet_tickets(issued_by_employee_id);
CREATE INDEX idx_fleet_tickets_issued_by_fleet ON fleet_tickets(issued_by_fleet_id);
```

**Run Migration**:
```bash
npm run migration:run
```

---

## ⚙️ PHASE 2: Service Layer Implementation

### 2.1 Employee Fleet Service

**File Path**: `src/employees/services/employee-fleet.service.ts`

```typescript
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeFleetAssignment } from '../entities/employee-fleet-assignment.entity';
import { BusStationEmployee } from '../entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';

@Injectable()
export class EmployeeFleetService {
  constructor(
    @InjectRepository(EmployeeFleetAssignment)
    private readonly assignmentRepository: Repository<EmployeeFleetAssignment>,
    @InjectRepository(BusStationEmployee)
    private readonly employeeRepository: Repository<BusStationEmployee>,
    @InjectRepository(Fleet)
    private readonly fleetRepository: Repository<Fleet>,
  ) {}

  async assignEmployeeToFleet(employeeId: string, fleetId: string): Promise<EmployeeFleetAssignment> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({ where: { id: employeeId } });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    // Validate fleet exists
    const fleet = await this.fleetRepository.findOne({ where: { id: fleetId } });
    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    // Check existing assignment
    const existingAssignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId },
    });

    if (existingAssignment?.is_active) {
      throw new ConflictException('Employee is already assigned to this fleet');
    }

    // Reactivate if exists but inactive
    if (existingAssignment && !existingAssignment.is_active) {
      existingAssignment.is_active = true;
      return this.assignmentRepository.save(existingAssignment);
    }

    // Create new assignment
    const assignment = this.assignmentRepository.create({
      employee_id: employeeId,
      fleet_id: fleetId,
      is_active: true,
    });

    return this.assignmentRepository.save(assignment);
  }

  async removeEmployeeFromFleet(employeeId: string, fleetId: string): Promise<void> {
    const assignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
    });

    if (!assignment) {
      throw new NotFoundException('Fleet assignment not found');
    }

    assignment.is_active = false;
    await this.assignmentRepository.save(assignment);
  }

  async getEmployeeFleets(employeeId: string): Promise<Fleet[]> {
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      relations: ['fleet'],
    });

    return assignments.map(assignment => assignment.fleet);
  }

  async getEmployeeFleetIds(employeeId: string): Promise<string[]> {
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      select: ['fleet_id'],
    });

    return assignments.map(assignment => assignment.fleet_id);
  }

  async canEmployeeAccessFleet(employeeId: string, fleetId: string): Promise<boolean> {
    const assignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
    });

    return !!assignment;
  }
}
```

### 2.2 Enhanced Bus Schedule Service

**File**: `src/bus-schedule/bus-schedule.service.ts`

**Add these imports**:
```typescript
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
```

**Update constructor**:
```typescript
constructor(
  // ... existing dependencies
  private readonly employeeFleetService: EmployeeFleetService,
) {}
```

**Add new method**:
```typescript
async searchByPlaceIdsForUser(
  searchDto: SearchBusScheduleDto,
  userId: string,
  userRole: EmployeeRole,
): Promise<BusScheduleWithAvailability[]> {
  // Get user's allowed fleets
  const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

  if (allowedFleetIds.length === 0) {
    return [];
  }

  // Copy logic from existing searchByPlaceIds method but add fleet filtering
  const {
    fromPlaceId,
    toPlaceId,
    departureDate,
    numTickets,
    busTypes,
    sortByDepartureTime,
    sortByPrice,
    departureTimeFrom,
    departureTimeTo,
  } = searchDto;

  const vietnamNow = dayjs().tz('Asia/Ho_Chi_Minh');
  const searchDate = dayjs(departureDate);
  const isToday = searchDate.isSame(vietnamNow, 'day');
  const searchDayOfWeek = searchDate.day();

  const queryBuilder = this.busScheduleRepository
    .createQueryBuilder('schedule')
    .leftJoinAndSelect('schedule.bus', 'bus')
    .leftJoinAndSelect('bus.fleet', 'fleet')
    .leftJoinAndSelect('schedule.departure_place', 'departure_place')
    .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
    .leftJoinAndSelect('dropoffs.arrival_place', 'dropoff_arrival_place')
    .where('schedule.departure_place_id = :fromPlaceId', { fromPlaceId })
    .andWhere('schedule.status = :status', { status: ScheduleStatus.ACTIVE })
    .andWhere('schedule.is_active = :isActive', { isActive: true })
    .andWhere('dropoff_arrival_place.id = :toPlaceId', { toPlaceId })
    .andWhere('schedule.days_of_week::jsonb @> :searchDayOfWeek', {
      searchDayOfWeek: JSON.stringify([searchDayOfWeek]),
    })
    // ADD FLEET FILTERING
    .andWhere('fleet.id IN (:...allowedFleetIds)', { allowedFleetIds });

  // Apply existing filters
  if (busTypes?.length > 0) {
    queryBuilder.andWhere('bus.bus_type IN (:...busTypes)', { busTypes });
  }

  if (departureTimeFrom) {
    queryBuilder.andWhere('schedule.departure_time >= :departureTimeFrom', {
      departureTimeFrom,
    });
  }

  if (departureTimeTo) {
    queryBuilder.andWhere('schedule.departure_time <= :departureTimeTo', {
      departureTimeTo,
    });
  }

  if (isToday) {
    const currentTimeVietnam = vietnamNow.format('HH:mm:ss');
    queryBuilder.andWhere('schedule.departure_time > :currentTime', {
      currentTime: currentTimeVietnam,
    });
  }

  // Apply sorting
  if (sortByDepartureTime) {
    queryBuilder.addOrderBy(
      'schedule.departure_time',
      sortByDepartureTime === SortOrder.ASC ? 'ASC' : 'DESC',
    );
  }

  if (sortByPrice) {
    queryBuilder.addOrderBy(
      'dropoffs.ticket_price',
      sortByPrice === SortOrder.ASC ? 'ASC' : 'DESC',
    );
  }

  if (!sortByDepartureTime && !sortByPrice) {
    queryBuilder.addOrderBy('schedule.departure_time', 'ASC');
  }

  const schedules = await queryBuilder.getMany();

  // Continue with existing logic for calculating remaining tickets
  const ticketCountMap = await this.calculateRemainingTicketsForSchedules(
    schedules,
    departureDate,
  );

  return schedules
    .map((schedule) => {
      const destinationDropoff = schedule.dropoffs.find(
        (dropoff) => dropoff.arrival_place_id === toPlaceId,
      );

      if (destinationDropoff?.duration_minutes) {
        const arrivalInfo = destinationDropoff.calculateArrivalTime(
          schedule.departure_time,
          departureDate,
        );
        schedule.arrival_time = arrivalInfo.arrival_time;
      }

      const remainingTickets = ticketCountMap.get(schedule.id) || 0;

      return {
        ...schedule,
        remainingTickets,
      } as BusScheduleWithAvailability;
    })
    .filter((schedule) => {
      const destinationDropoff = schedule.dropoffs.find(
        (dropoff) => dropoff.arrival_place_id === toPlaceId,
      );
      return destinationDropoff && schedule.remainingTickets >= numTickets;
    });
}

private async getUserAllowedFleets(userId: string, userRole: EmployeeRole): Promise<string[]> {
  // Official employees can access all fleets
  if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(userRole)) {
    const allFleets = await this.fleetRepository.find({
      where: { is_active: true },
      select: ['id'],
    });
    return allFleets.map(fleet => fleet.id);
  }

  // Retailers only access assigned fleets
  if (userRole === EmployeeRole.RETAILER) {
    return this.employeeFleetService.getEmployeeFleetIds(userId);
  }

  return [];
}
```

### 2.3 Enhanced Places Service

**File**: `src/places/places.service.ts`

**Add imports and inject EmployeeFleetService (same as BusScheduleService)**

**Add new method**:
```typescript
async findAllWithSchedulesForUser(
  departureDate: string | undefined,
  userId: string,
  userRole: EmployeeRole,
): Promise<PlaceWithSchedulesDto[]> {
  const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

  if (allowedFleetIds.length === 0) {
    return [];
  }

  const targetDate = departureDate || new Date().toISOString().split('T')[0];
  const dayOfWeek = new Date(targetDate).getDay();

  const schedulesWithPlace = await this.busScheduleRepository
    .createQueryBuilder('schedule')
    .leftJoinAndSelect('schedule.departure_place', 'place')
    .leftJoinAndSelect('schedule.bus', 'bus', 'bus.is_active = :busActive', { busActive: true })
    .leftJoinAndSelect('bus.fleet', 'fleet',
      'fleet.is_active = :fleetActive AND fleet.id IN (:...allowedFleetIds)',
      { fleetActive: true, allowedFleetIds })
    .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
    .leftJoinAndSelect('dropoffs.arrival_place', 'arrival_place')
    .where('schedule.is_active = :isActive', { isActive: true })
    .andWhere('bus.id IS NOT NULL')
    .andWhere('fleet.id IS NOT NULL')
    .andWhere('(schedule.days_of_week IS NULL OR schedule.days_of_week::jsonb @> :searchDayOfWeek)',
      { searchDayOfWeek: JSON.stringify([dayOfWeek]) })
    .orderBy('place.name', 'ASC')
    .addOrderBy('schedule.departure_time', 'ASC')
    .getMany();

  // Continue with existing grouping and processing logic from original method
  // ... (copy the rest of the findAllWithSchedules method)
}

// Add the same getUserAllowedFleets helper method
private async getUserAllowedFleets(userId: string, userRole: EmployeeRole): Promise<string[]> {
  // Same implementation as BusScheduleService
}
```

### 2.4 Enhanced Order Service

**File**: `src/order/order.service.ts`

**Add imports and inject EmployeeFleetService**

**Add new method**:
```typescript
async createOrderWithIssuer(
  createOrderDto: CreateOrderDto,
  userId: string,
  userRole: EmployeeRole,
): Promise<Order> {
  const issuerFleetId = await this.determineIssuerFleet(userId, userRole, createOrderDto);

  const order = this.orderRepository.create({
    ...createOrderDto,
    issued_by_employee_id: userId,
    issued_by_fleet_id: issuerFleetId,
  });

  const savedOrder = await this.orderRepository.save(order);

  // Also update tickets with issuer information
  if (createOrderDto.tickets && createOrderDto.tickets.length > 0) {
    await this.updateTicketsWithIssuer(createOrderDto.tickets, userId, issuerFleetId);
  }

  return savedOrder;
}

private async determineIssuerFleet(
  userId: string,
  userRole: EmployeeRole,
  orderDto: CreateOrderDto,
): Promise<string | null> {
  // For retailers, use their assigned fleet (assume single fleet for simplicity)
  if (userRole === EmployeeRole.RETAILER) {
    const fleetIds = await this.employeeFleetService.getEmployeeFleetIds(userId);
    return fleetIds.length > 0 ? fleetIds[0] : null;
  }

  // For official employees, extract fleet from order tickets
  // This requires examining the schedule to determine fleet
  // Implementation depends on your CreateOrderDto structure
  return null;
}

private async updateTicketsWithIssuer(
  ticketIds: string[],
  employeeId: string,
  fleetId: string,
): Promise<void> {
  if (ticketIds.length > 0) {
    await this.fleetTicketRepository.update(
      { id: In(ticketIds) },
      {
        issued_by_employee_id: employeeId,
        issued_by_fleet_id: fleetId,
      }
    );
  }
}
```

---

## 🔐 PHASE 3: Authorization System

### 3.1 Fleet Permission Guard

**File Path**: `src/auth/guards/fleet-permission.guard.ts`

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';

@Injectable()
export class FleetPermissionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    // Official employees can access all fleets
    if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(user.role)) {
      return true;
    }

    // Retailers need fleet assignment validation (done in service layer)
    if (user.role === EmployeeRole.RETAILER) {
      return true;
    }

    return false;
  }
}
```

### 3.2 Fleet Access Decorator

**File Path**: `src/auth/decorators/fleet-access.decorator.ts`

```typescript
import { SetMetadata } from '@nestjs/common';

export const FLEET_ACCESS_KEY = 'fleet-access';
export const FleetAccess = () => SetMetadata(FLEET_ACCESS_KEY, true);
```

---

## 🌐 PHASE 4: API Layer Implementation

### 4.1 Employee Fleet Controller

**File Path**: `src/employees/controllers/employee-fleet.controller.ts`

```typescript
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Auth } from '../../auth/decorators/auth.decorator';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { EmployeeRole } from '../entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../services/employee-fleet.service';

@ApiTags('Employee Fleet Management')
@ApiBearerAuth()
@Auth()
@UseGuards(RolesGuard)
@Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
@Controller({
  path: 'employees/fleet-assignments',
  version: '1',
})
export class EmployeeFleetController {
  constructor(private readonly employeeFleetService: EmployeeFleetService) {}

  @Post(':employeeId/fleets/:fleetId')
  @ApiOperation({ summary: 'Assign employee to fleet' })
  @ApiResponse({ status: 201, description: 'Employee successfully assigned to fleet' })
  @ApiResponse({ status: 404, description: 'Employee or fleet not found' })
  @ApiResponse({ status: 409, description: 'Employee already assigned to fleet' })
  async assignFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ) {
    return this.employeeFleetService.assignEmployeeToFleet(employeeId, fleetId);
  }

  @Delete(':employeeId/fleets/:fleetId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove employee from fleet' })
  @ApiResponse({ status: 204, description: 'Employee successfully removed from fleet' })
  @ApiResponse({ status: 404, description: 'Fleet assignment not found' })
  async removeFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ): Promise<void> {
    return this.employeeFleetService.removeEmployeeFromFleet(employeeId, fleetId);
  }

  @Get(':employeeId/fleets')
  @ApiOperation({ summary: 'Get employee fleet assignments' })
  @ApiResponse({ status: 200, description: 'List of fleets assigned to employee' })
  async getEmployeeFleets(@Param('employeeId') employeeId: string) {
    return this.employeeFleetService.getEmployeeFleets(employeeId);
  }
}
```

### 4.2 Update Existing Controllers

#### Bus Schedule Controller
**File**: `src/bus-schedule/bus-schedule.controller.ts`

**Add imports**:
```typescript
import { FleetAccess } from '../../auth/decorators/fleet-access.decorator';
import { FleetPermissionGuard } from '../../auth/guards/fleet-permission.guard';
```

**Update search method**:
```typescript
@Get('search')
@FleetAccess()
@UseGuards(FleetPermissionGuard)
@ApiOperation({
  summary: 'Search bus schedules by departure and arrival places',
  description: 'Returns available bus schedules filtered by user fleet access. Retailers only see schedules for their assigned fleets.',
})
async search(
  @Query() searchBusScheduleDto: SearchBusScheduleDto,
  @Req() request: any,
) {
  const { user } = request;
  return this.busScheduleService.searchByPlaceIdsForUser(
    searchBusScheduleDto,
    user.id,
    user.role,
  );
}
```

#### Places Controller
**File**: `src/places/places.controller.ts`

**Update findAllWithSchedules method**:
```typescript
@Get('with-schedules')
@FleetAccess()
@UseGuards(FleetPermissionGuard)
@ApiOperation({
  summary: 'Get all places with their bus schedules filtered by user fleet access',
})
async findAllWithSchedules(
  @Query('departureDate') departureDate?: string,
  @Req() request: any,
): Promise<PlaceWithSchedulesDto[]> {
  const { user } = request;
  return this.placesService.findAllWithSchedulesForUser(
    departureDate,
    user.id,
    user.role,
  );
}
```

#### Order Controller
**File**: `src/order/order.controller.ts`

**Update create method**:
```typescript
@Post()
@FleetAccess()
@UseGuards(FleetPermissionGuard)
@ApiOperation({ summary: 'Create order with issuer tracking' })
async create(
  @Body() createOrderDto: CreateOrderDto,
  @Req() request: any,
) {
  const { user } = request;
  return this.orderService.createOrderWithIssuer(
    createOrderDto,
    user.id,
    user.role,
  );
}
```

---

## 📦 Module Configuration Updates

### Employee Module
**File**: `src/employees/employees.module.ts`

```typescript
// Add imports
import { EmployeeFleetAssignment } from './entities/employee-fleet-assignment.entity';
import { EmployeeFleetService } from './services/employee-fleet.service';
import { EmployeeFleetController } from './controllers/employee-fleet.controller';
import { Fleet } from '../fleet/entities/fleet.entity';

// Update TypeOrmModule.forFeature
TypeOrmModule.forFeature([
  BusStationEmployee,
  EmployeeFleetAssignment, // ADD
  Fleet, // ADD
]),

// Update providers
providers: [
  EmployeesService,
  EmployeeFleetService, // ADD
],

// Update controllers
controllers: [
  EmployeesController,
  EmployeeFleetController, // ADD
],

// Update exports
exports: [
  EmployeesService,
  EmployeeFleetService, // ADD
],
```

### Other Modules
**Add EmployeesModule import to**:
- `src/bus-schedule/bus-schedule.module.ts`
- `src/places/places.module.ts`
- `src/order/order.module.ts`

**Auth Module** - Add FleetPermissionGuard to providers and exports

---

## 🧪 PHASE 5: Testing Strategy

### Unit Tests to Create
- `src/employees/services/employee-fleet.service.spec.ts`
- `src/employees/controllers/employee-fleet.controller.spec.ts`
- `src/auth/guards/fleet-permission.guard.spec.ts`

### Tests to Update
- `src/bus-schedule/bus-schedule.service.spec.ts`
- `src/places/places.service.spec.ts`
- `src/order/order.service.spec.ts`

### Integration Tests
- `test/retailer-fleet-system.e2e-spec.ts`

### Critical Test Scenarios

1. **Retailer Fleet Assignment**
   ```typescript
   // Test: Retailer can only see assigned fleet schedules
   // Test: Retailer cannot access other fleets
   // Test: Retailer can create orders for assigned fleet only
   ```

2. **Official Employee Access**
   ```typescript
   // Test: Admin/Manager/Operator can see all fleets
   // Test: Can create orders for any fleet
   // Test: Proper issuer tracking
   ```

3. **Data Isolation**
   ```typescript
   // Test: Fleet assignments work correctly
   // Test: Filtered queries return correct data
   // Test: Authorization guards work properly
   ```

---

## 🚀 PHASE 6: Deployment & Migration

### Pre-deployment Checklist
- [ ] Database backup completed
- [ ] Migration tested in staging
- [ ] All tests pass
- [ ] Performance testing completed
- [ ] Security review completed

### Deployment Steps
1. **Stop application**
2. **Run migration**: `npm run migration:run`
3. **Deploy new code**
4. **Start application**
5. **Verify health checks**
6. **Create test data**

### Post-deployment Verification
- [ ] All API endpoints respond correctly
- [ ] Fleet assignments work
- [ ] Data filtering works correctly
- [ ] Issuer tracking works
- [ ] Performance is acceptable

---

## 📊 Implementation Checklist

### Phase 1: Database & Entities ✅ COMPLETED
- [x] Create EmployeeFleetAssignment entity
- [x] Update BusStationEmployee entity (add RETAILER role, relationship)
- [x] Update Fleet entity (add relationship)
- [x] Update Order entity (add issuer fields)
- [x] Update FleetTicket entity (add issuer fields)
- [x] Auto-sync enabled (no manual migration needed)
- [x] Verify entity loading

### Phase 2: Services ✅ MOSTLY COMPLETED
- [x] Create EmployeeFleetService
- [x] Update BusScheduleService (add user filtering)
- [x] Update PlacesService (add user filtering)
- [ ] Update OrderService (add issuer tracking)
- [ ] Test all service methods

### Phase 3: Authorization ✅ COMPLETED
- [x] Create FleetPermissionGuard
- [x] Create FleetAccess decorator
- [ ] Test guard functionality

### Phase 4: Controllers ✅ MOSTLY COMPLETED
- [x] Create EmployeeFleetController
- [x] Update BusScheduleController
- [x] Update PlacesController (minor linter issues to resolve)
- [ ] Update OrderController
- [ ] Test all endpoints

### Phase 5: Modules ✅ MOSTLY COMPLETED
- [x] Update EmployeesModule
- [x] Update BusScheduleModule
- [x] Update PlacesModule
- [ ] Update OrderModule
- [ ] Update AuthModule
- [ ] Verify module loading

### Phase 6: Testing
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Write e2e tests
- [ ] All tests pass

---

## 🔧 API Endpoints Reference

### New Endpoints
```
POST   /v1/employees/fleet-assignments/{employeeId}/fleets/{fleetId}
DELETE /v1/employees/fleet-assignments/{employeeId}/fleets/{fleetId}
GET    /v1/employees/fleet-assignments/{employeeId}/fleets
```

### Modified Endpoints
```
GET /v1/bus-schedules/search           # Now filters by user fleet access
GET /v1/places/with-schedules          # Now filters by user fleet access
POST /v1/orders                        # Now includes issuer tracking
```

---

## 🚨 Troubleshooting Guide

### Common Issues

**Migration Fails**
- Check enum value doesn't already exist
- Verify all foreign key tables exist
- Check database permissions

**Fleet Filtering Not Working**
- Verify FleetPermissionGuard is applied
- Check service method calls correct filtering
- Verify fleet assignments exist in database

**Issuer Information Not Saved**
- Check user context is passed to service methods
- Verify order/ticket creation uses new methods
- Check database columns were added correctly

### Performance Issues
- Add database indexes if queries are slow
- Implement pagination for large result sets
- Consider caching user fleet assignments

---

## 📈 Success Metrics

### Functional Metrics
- [ ] Retailers can only access assigned fleet data
- [ ] Official employees can access all fleet data
- [ ] All orders/tickets have issuer information
- [ ] Fleet assignments can be managed via API

### Performance Metrics
- [ ] API response times < 500ms
- [ ] Database query performance acceptable
- [ ] No memory leaks or excessive resource usage

### Security Metrics
- [ ] No unauthorized access to fleet data
- [ ] All endpoints properly protected
- [ ] Audit trail complete and accurate

---

**This master plan provides complete context and implementation guidance that can be referenced consistently across multiple chat sessions. Each section is self-contained with specific file paths, code examples, and implementation steps.**