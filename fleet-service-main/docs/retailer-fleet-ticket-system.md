# Retailer Fleet Ticket System - Implementation Plan & Documentation

## Overview

This document outlines the implementation plan for enabling retailers to sell fleet tickets. The new system introduces fleet-specific permissions for users while maintaining the ability for official bus station employees to sell tickets for all fleets.

## Current System Analysis

### Existing Entities Structure
- **BusStationEmployee**: Current employee/user system with roles (ADMIN, MANAGER, OPERATOR)
- **Fleet**: Fleet entity with buses relationship
- **Bus**: Buses belonging to fleets
- **BusSchedule**: Schedules with bus and departure place relationships
- **Order**: Customer orders
- **FleetTicket**: Individual tickets linked to schedules and orders

### Current Authentication & Authorization
- JWT-based authentication for employees
- Role-based access control (RolesGuard)
- API key authentication for external services

## New Business Requirements

1. **Fleet Assignment**: Assign users to specific fleets for selling permissions
2. **Filtered Data**: Users only see schedules/places for their assigned fleets
3. **Issuer Tracking**: Track which fleet and user issued each order/ticket
4. **Official Employee Override**: Bus station employees can sell for all fleets

## Implementation Plan

### Phase 1: Database Schema Changes

#### 1.1 User Fleet Assignment Entity
Create a many-to-many relationship between employees and fleets.

```typescript
// New Entity: src/employees/entities/employee-fleet-assignment.entity.ts
@Entity('employee_fleet_assignments')
export class EmployeeFleetAssignment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'employee_id' })
  employee_id: string;

  @Column({ name: 'fleet_id' })
  fleet_id: string;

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

#### 1.2 Update Existing Entities

**BusStationEmployee Entity Updates:**
```typescript
// Add new role for retailers
export enum EmployeeRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator',
  RETAILER = 'retailer', // New role
}

// Add relationship to fleet assignments
@OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.employee)
fleet_assignments: EmployeeFleetAssignment[];
```

**Fleet Entity Updates:**
```typescript
// Add relationship to employee assignments
@OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.fleet)
employee_assignments: EmployeeFleetAssignment[];
```

**Order Entity Updates:**
```typescript
// Add issuer information
@Column({ nullable: true, name: 'issued_by_employee_id' })
issued_by_employee_id?: string;

@Column({ nullable: true, name: 'issued_by_fleet_id' })
issued_by_fleet_id?: string;

@ManyToOne(() => BusStationEmployee)
@JoinColumn({ name: 'issued_by_employee_id' })
issued_by_employee?: BusStationEmployee;

@ManyToOne(() => Fleet)
@JoinColumn({ name: 'issued_by_fleet_id' })
issued_by_fleet?: Fleet;
```

**FleetTicket Entity Updates:**
```typescript
// Add issuer information
@Column({ nullable: true, name: 'issued_by_employee_id' })
issued_by_employee_id?: string;

@Column({ nullable: true, name: 'issued_by_fleet_id' })
issued_by_fleet_id?: string;

@ManyToOne(() => BusStationEmployee)
@JoinColumn({ name: 'issued_by_employee_id' })
issued_by_employee?: BusStationEmployee;

@ManyToOne(() => Fleet)
@JoinColumn({ name: 'issued_by_fleet_id' })
issued_by_fleet?: Fleet;
```

### Phase 2: Authorization System Updates

#### 2.1 Fleet Permission Guard
```typescript
// src/auth/guards/fleet-permission.guard.ts
@Injectable()
export class FleetPermissionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Official employees can access all fleets
    if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(user.role)) {
      return true;
    }

    // Retailers need fleet assignment validation
    if (user.role === EmployeeRole.RETAILER) {
      // This will be validated in the service layer with specific fleet access
      return true;
    }

    return false;
  }
}
```

#### 2.2 Fleet Access Decorator
```typescript
// src/auth/decorators/fleet-access.decorator.ts
export const FleetAccess = () => SetMetadata('fleet-access', true);
```

### Phase 3: Service Layer Updates

#### 3.1 Employee Fleet Service
```typescript
// src/employees/services/employee-fleet.service.ts
@Injectable()
export class EmployeeFleetService {
  async assignEmployeeToFleet(employeeId: string, fleetId: string): Promise<EmployeeFleetAssignment> {
    // Implementation for assigning employee to fleet
  }

  async getEmployeeFleets(employeeId: string): Promise<Fleet[]> {
    // Get all fleets assigned to an employee
  }

  async removeEmployeeFromFleet(employeeId: string, fleetId: string): Promise<void> {
    // Remove fleet assignment
  }

  async canEmployeeAccessFleet(employeeId: string, fleetId: string): Promise<boolean> {
    // Check if employee can access a specific fleet
  }
}
```

#### 3.2 Enhanced Bus Schedule Service
```typescript
// Updates to src/bus-schedule/bus-schedule.service.ts
async searchByPlaceIdsForUser(
  searchDto: SearchBusScheduleDto,
  userId: string,
  userRole: EmployeeRole
): Promise<BusScheduleWithAvailability[]> {
  // Get user's allowed fleets
  const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

  // Modify existing query to filter by fleet IDs
  const queryBuilder = this.busScheduleRepository
    .createQueryBuilder('schedule')
    .leftJoinAndSelect('schedule.bus', 'bus')
    .leftJoinAndSelect('bus.fleet', 'fleet')
    // ... existing joins ...
    .where('schedule.departure_place_id = :fromPlaceId', { fromPlaceId })
    .andWhere('fleet.id IN (:...allowedFleetIds)', { allowedFleetIds })
    // ... rest of existing conditions ...
}

private async getUserAllowedFleets(userId: string, userRole: EmployeeRole): Promise<string[]> {
  // Official employees can access all fleets
  if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(userRole)) {
    const allFleets = await this.fleetRepository.find({ where: { is_active: true } });
    return allFleets.map(fleet => fleet.id);
  }

  // Retailers only access assigned fleets
  const assignments = await this.employeeFleetAssignmentRepository.find({
    where: { employee_id: userId, is_active: true },
    relations: ['fleet']
  });

  return assignments.map(assignment => assignment.fleet_id);
}
```

#### 3.3 Enhanced Places Service
```typescript
// Updates to src/places/places.service.ts
async findAllWithSchedulesForUser(
  departureDate: string | undefined,
  userId: string,
  userRole: EmployeeRole
): Promise<PlaceWithSchedulesDto[]> {
  // Get user's allowed fleets
  const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

  // Modify existing query to filter by fleet IDs
  const schedulesWithPlace = await this.busScheduleRepository
    .createQueryBuilder('schedule')
    .leftJoinAndSelect('schedule.departure_place', 'place')
    .leftJoinAndSelect('schedule.bus', 'bus', 'bus.is_active = :busActive')
    .leftJoinAndSelect('bus.fleet', 'fleet', 'fleet.is_active = :fleetActive AND fleet.id IN (:...allowedFleetIds)')
    // ... rest of existing query with fleet filter ...
    .setParameters({
      busActive: true,
      fleetActive: true,
      allowedFleetIds,
      searchDayOfWeek: JSON.stringify([dayOfWeek])
    })
    // ... rest of query ...
}
```

#### 3.4 Enhanced Order Service
```typescript
// Updates to src/order/order.service.ts
async createOrderWithIssuer(
  createOrderDto: CreateOrderDto,
  userId: string,
  userRole: EmployeeRole
): Promise<Order> {
  // Determine issuer fleet
  const issuerFleetId = await this.determineIssuerFleet(userId, userRole, createOrderDto);

  const order = await this.orderRepository.save({
    ...createOrderDto,
    issued_by_employee_id: userId,
    issued_by_fleet_id: issuerFleetId,
  });

  return order;
}

private async determineIssuerFleet(
  userId: string,
  userRole: EmployeeRole,
  orderDto: CreateOrderDto
): Promise<string | null> {
  // For official employees, determine fleet from the tickets in the order
  if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(userRole)) {
    // Extract fleet from first ticket's schedule
    // Implementation needed based on order structure
    return null; // Or specific fleet logic
  }

  // For retailers, use their assigned fleet (assuming single fleet assignment for simplicity)
  const assignment = await this.employeeFleetAssignmentRepository.findOne({
    where: { employee_id: userId, is_active: true }
  });

  return assignment?.fleet_id || null;
}
```

### Phase 4: API Updates

#### 4.1 Employee Fleet Management Endpoints
```typescript
// src/employees/controllers/employee-fleet.controller.ts
@ApiTags('Employee Fleet Management')
@Auth()
@Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
@Controller({
  path: 'employees/fleet-assignments',
  version: '1',
})
export class EmployeeFleetController {
  @Post(':employeeId/fleets/:fleetId')
  async assignFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ) {
    return this.employeeFleetService.assignEmployeeToFleet(employeeId, fleetId);
  }

  @Delete(':employeeId/fleets/:fleetId')
  async removeFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ) {
    return this.employeeFleetService.removeEmployeeFromFleet(employeeId, fleetId);
  }

  @Get(':employeeId/fleets')
  async getEmployeeFleets(@Param('employeeId') employeeId: string) {
    return this.employeeFleetService.getEmployeeFleets(employeeId);
  }
}
```

#### 4.2 Update Existing Controllers
```typescript
// Updates to src/bus-schedule/bus-schedule.controller.ts
@Get('search')
@FleetAccess()
@UseGuards(FleetPermissionGuard)
async search(
  @Query() searchDto: SearchBusScheduleDto,
  @Req() request: any
) {
  const { user } = request;
  return this.busScheduleService.searchByPlaceIdsForUser(
    searchDto,
    user.id,
    user.role
  );
}

// Updates to src/places/places.controller.ts
@Get('with-schedules')
@FleetAccess()
@UseGuards(FleetPermissionGuard)
async findAllWithSchedules(
  @Query('departureDate') departureDate?: string,
  @Req() request: any
) {
  const { user } = request;
  return this.placesService.findAllWithSchedulesForUser(
    departureDate,
    user.id,
    user.role
  );
}

// Updates to src/order/order.controller.ts
@Post()
@FleetAccess()
@UseGuards(FleetPermissionGuard)
async create(
  @Body() createOrderDto: CreateOrderDto,
  @Req() request: any
) {
  const { user } = request;
  return this.orderService.createOrderWithIssuer(
    createOrderDto,
    user.id,
    user.role
  );
}
```

### Phase 5: Database Migration

#### 5.1 Create Migration Files
```sql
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

-- Add RETAILER role to enum
ALTER TYPE employeerole ADD VALUE 'retailer';

-- Add issuer columns to orders table
ALTER TABLE orders ADD COLUMN issued_by_employee_id UUID REFERENCES bus_station_employees(id);
ALTER TABLE orders ADD COLUMN issued_by_fleet_id UUID REFERENCES fleets(id);

-- Add issuer columns to fleet_tickets table
ALTER TABLE fleet_tickets ADD COLUMN issued_by_employee_id UUID REFERENCES bus_station_employees(id);
ALTER TABLE fleet_tickets ADD COLUMN issued_by_fleet_id UUID REFERENCES fleets(id);

-- Create indexes for performance
CREATE INDEX idx_employee_fleet_assignments_employee_id ON employee_fleet_assignments(employee_id);
CREATE INDEX idx_employee_fleet_assignments_fleet_id ON employee_fleet_assignments(fleet_id);
CREATE INDEX idx_orders_issued_by_employee ON orders(issued_by_employee_id);
CREATE INDEX idx_orders_issued_by_fleet ON orders(issued_by_fleet_id);
CREATE INDEX idx_fleet_tickets_issued_by_employee ON fleet_tickets(issued_by_employee_id);
CREATE INDEX idx_fleet_tickets_issued_by_fleet ON fleet_tickets(issued_by_fleet_id);
```

### Phase 6: Testing Strategy

#### 6.1 Unit Tests
- Test fleet assignment logic
- Test user permission validation
- Test filtered queries for retailers vs officials
- Test issuer information tracking

#### 6.2 Integration Tests
- Test complete ticket selling flow for retailers
- Test complete ticket selling flow for officials
- Test fleet assignment management
- Test data filtering in search results

#### 6.3 E2E Tests
- Retailer login and fleet access validation
- Official employee full access validation
- Order creation with proper issuer tracking
- Search results filtering based on user role

## Implementation Checklist

### Database & Entities
- [ ] Create EmployeeFleetAssignment entity
- [ ] Update BusStationEmployee entity with new role and relationships
- [ ] Update Fleet entity with employee assignments relationship
- [ ] Update Order entity with issuer information
- [ ] Update FleetTicket entity with issuer information
- [ ] Create and run database migrations

### Services
- [ ] Create EmployeeFleetService
- [ ] Update BusScheduleService with user-based filtering
- [ ] Update PlacesService with user-based filtering
- [ ] Update OrderService with issuer tracking
- [ ] Update TicketService with issuer tracking

### Controllers & API
- [ ] Create EmployeeFleetController
- [ ] Update BusScheduleController with fleet access guard
- [ ] Update PlacesController with fleet access guard
- [ ] Update OrderController with issuer tracking

### Authentication & Authorization
- [ ] Create FleetPermissionGuard
- [ ] Create FleetAccess decorator
- [ ] Update existing guards if needed

### Testing
- [ ] Write unit tests for all new services
- [ ] Write integration tests for fleet assignment flows
- [ ] Write E2E tests for retailer vs official workflows
- [ ] Update existing tests affected by changes

### Documentation
- [ ] Update API documentation
- [ ] Create user guides for fleet assignment management
- [ ] Document role-based access control changes

## Security Considerations

1. **Data Isolation**: Ensure retailers can only access their assigned fleet data
2. **Role Validation**: Strict validation of employee roles and permissions
3. **Audit Trail**: Complete tracking of who issued which orders/tickets
4. **Fleet Assignment Validation**: Prevent unauthorized fleet assignments

## Performance Considerations

1. **Database Indexing**: Proper indexes on fleet assignment and issuer columns
2. **Query Optimization**: Efficient filtering of schedules by fleet assignments
3. **Caching Strategy**: Consider caching user fleet assignments
4. **Pagination**: Ensure filtered queries support proper pagination

## Future Enhancements

1. **Multi-Fleet Retailers**: Support retailers assigned to multiple fleets
2. **Fleet Hierarchy**: Support for fleet hierarchies and sub-fleets
3. **Commission Tracking**: Track commissions for retailer sales
4. **Advanced Reporting**: Fleet-specific sales and performance reports
5. **Mobile App Support**: Extend API for mobile retailer applications

## Risk Mitigation

1. **Gradual Rollout**: Implement feature flags for gradual deployment
2. **Data Backup**: Ensure proper backup before schema changes
3. **Rollback Plan**: Prepare rollback scripts for database changes
4. **Testing Environment**: Thorough testing in staging environment
5. **Monitoring**: Enhanced monitoring for new permission logic

---

This implementation plan provides a comprehensive approach to enabling retailers to sell fleet tickets while maintaining security, performance, and extensibility. The phased approach allows for incremental development and testing of each component.