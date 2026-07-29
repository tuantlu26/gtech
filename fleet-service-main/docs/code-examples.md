# Retailer Fleet Ticket System - Code Examples

This document provides concrete code examples for implementing the retailer fleet ticket system.

## Entity Examples

### Employee Fleet Assignment Entity

```typescript
// src/employees/entities/employee-fleet-assignment.entity.ts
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

  @ApiProperty({ description: 'Assignment creation date' })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({ description: 'Assignment last update date' })
  @UpdateDateColumn()
  updated_at: Date;

  @ApiProperty({ type: () => BusStationEmployee })
  @ManyToOne(() => BusStationEmployee, (employee) => employee.fleet_assignments)
  @JoinColumn({ name: 'employee_id' })
  employee: BusStationEmployee;

  @ApiProperty({ type: () => Fleet })
  @ManyToOne(() => Fleet, (fleet) => fleet.employee_assignments)
  @JoinColumn({ name: 'fleet_id' })
  fleet: Fleet;
}
```

### Updated Bus Station Employee Entity

```typescript
// src/employees/entities/bus-station-employee.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { EmployeeFleetAssignment } from './employee-fleet-assignment.entity';

export enum EmployeeRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator',
  RETAILER = 'retailer', // New role added
}

@Entity('bus_station_employees')
export class BusStationEmployee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  employeeId: string;

  @Column()
  fullName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: EmployeeRole,
    default: EmployeeRole.OPERATOR,
  })
  role: EmployeeRole;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // New relationship to fleet assignments
  @OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.employee)
  fleet_assignments: EmployeeFleetAssignment[];
}
```

## Service Examples

### Employee Fleet Service

```typescript
// src/employees/services/employee-fleet.service.ts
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

  async assignEmployeeToFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<EmployeeFleetAssignment> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    const existingAssignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId },
    });

    if (existingAssignment?.is_active) {
      throw new ConflictException('Employee is already assigned to this fleet');
    }

    const assignment = this.assignmentRepository.create({
      employee_id: employeeId,
      fleet_id: fleetId,
      is_active: true,
    });

    return this.assignmentRepository.save(assignment);
  }

  async removeEmployeeFromFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<void> {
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

    return assignments.map((assignment) => assignment.fleet);
  }

  async canEmployeeAccessFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<boolean> {
    const assignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
    });

    return !!assignment;
  }

  async getEmployeeFleetIds(employeeId: string): Promise<string[]> {
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      select: ['fleet_id'],
    });

    return assignments.map((assignment) => assignment.fleet_id);
  }
}
```

### Enhanced Bus Schedule Service

```typescript
// src/bus-schedule/bus-schedule.service.ts (additions)
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';

@Injectable()
export class BusScheduleService {
  constructor(
    // ... existing dependencies
    private readonly employeeFleetService: EmployeeFleetService,
  ) {}

  async searchByPlaceIdsForUser(
    searchDto: SearchBusScheduleDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<BusScheduleWithAvailability[]> {
    // Get user's allowed fleets
    const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

    if (allowedFleetIds.length === 0) {
      return []; // No access to any fleets
    }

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

    // Get current time in Vietnam timezone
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
      .andWhere('schedule.status = :status', {
        status: ScheduleStatus.ACTIVE,
      })
      .andWhere('schedule.is_active = :isActive', { isActive: true })
      .andWhere('dropoff_arrival_place.id = :toPlaceId', { toPlaceId })
      .andWhere('schedule.days_of_week::jsonb @> :searchDayOfWeek', {
        searchDayOfWeek: JSON.stringify([searchDayOfWeek]),
      })
      // Add fleet filtering
      .andWhere('fleet.id IN (:...allowedFleetIds)', { allowedFleetIds });

    // Apply existing filters...
    if (busTypes && busTypes.length > 0) {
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

    // Filter out past schedules for today
    if (isToday) {
      const currentTimeVietnam = vietnamNow.format('HH:mm:ss');
      queryBuilder.andWhere('schedule.departure_time > :currentTime', {
        currentTime: currentTimeVietnam,
      });
    }

    // Apply sorting...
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

    // Calculate remaining tickets and return
    const ticketCountMap = await this.calculateRemainingTicketsForSchedules(
      schedules,
      departureDate,
    );

    return schedules
      .map((schedule) => {
        const destinationDropoff = schedule.dropoffs.find(
          (dropoff) => dropoff.arrival_place_id === toPlaceId,
        );

        if (destinationDropoff && destinationDropoff.duration_minutes) {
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

  private async getUserAllowedFleets(
    userId: string,
    userRole: EmployeeRole,
  ): Promise<string[]> {
    // Official employees can access all fleets
    if ([EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.OPERATOR].includes(userRole)) {
      const allFleets = await this.fleetRepository.find({
        where: { is_active: true },
        select: ['id'],
      });
      return allFleets.map((fleet) => fleet.id);
    }

    // Retailers only access assigned fleets
    if (userRole === EmployeeRole.RETAILER) {
      return this.employeeFleetService.getEmployeeFleetIds(userId);
    }

    return []; // No access for unknown roles
  }
}
```

## Guard Examples

### Fleet Permission Guard

```typescript
// src/auth/guards/fleet-permission.guard.ts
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

### Fleet Access Decorator

```typescript
// src/auth/decorators/fleet-access.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const FLEET_ACCESS_KEY = 'fleet-access';
export const FleetAccess = () => SetMetadata(FLEET_ACCESS_KEY, true);
```

## Controller Examples

### Employee Fleet Controller

```typescript
// src/employees/controllers/employee-fleet.controller.ts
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
  @ApiResponse({
    status: 201,
    description: 'Employee successfully assigned to fleet',
  })
  @ApiResponse({ status: 404, description: 'Employee or fleet not found' })
  @ApiResponse({
    status: 409,
    description: 'Employee already assigned to fleet',
  })
  async assignFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ) {
    return this.employeeFleetService.assignEmployeeToFleet(employeeId, fleetId);
  }

  @Delete(':employeeId/fleets/:fleetId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove employee from fleet' })
  @ApiResponse({
    status: 204,
    description: 'Employee successfully removed from fleet',
  })
  @ApiResponse({ status: 404, description: 'Fleet assignment not found' })
  async removeFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ): Promise<void> {
    return this.employeeFleetService.removeEmployeeFromFleet(
      employeeId,
      fleetId,
    );
  }

  @Get(':employeeId/fleets')
  @ApiOperation({ summary: 'Get employee fleet assignments' })
  @ApiResponse({
    status: 200,
    description: 'List of fleets assigned to employee',
  })
  async getEmployeeFleets(@Param('employeeId') employeeId: string) {
    return this.employeeFleetService.getEmployeeFleets(employeeId);
  }
}
```

### Updated Bus Schedule Controller

```typescript
// src/bus-schedule/bus-schedule.controller.ts (modifications)
import { FleetAccess } from '../../auth/decorators/fleet-access.decorator';
import { FleetPermissionGuard } from '../../auth/guards/fleet-permission.guard';

@Get('search')
@FleetAccess()
@UseGuards(FleetPermissionGuard)
@ApiOperation({
  summary: 'Search bus schedules by departure and arrival places',
  description:
    'Returns available bus schedules filtered by user fleet access. Retailers only see schedules for their assigned fleets.',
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

## DTO Examples

### Fleet Assignment DTOs

```typescript
// src/employees/dto/assign-fleet.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNotEmpty } from 'class-validator';

export class AssignFleetDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsUUID()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Fleet ID' })
  @IsUUID()
  @IsNotEmpty()
  fleetId: string;
}

// src/employees/dto/employee-fleet-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Fleet } from '../../fleet/entities/fleet.entity';

export class EmployeeFleetResponseDto {
  @ApiProperty({ description: 'Assignment ID' })
  id: string;

  @ApiProperty({ description: 'Employee ID' })
  employee_id: string;

  @ApiProperty({ description: 'Fleet ID' })
  fleet_id: string;

  @ApiProperty({ description: 'Fleet information' })
  fleet: Fleet;

  @ApiProperty({ description: 'Assignment creation date' })
  created_at: Date;
}
```

## Migration Example

```typescript
// src/migrations/XXXXXX-AddRetailerFleetSystem.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRetailerFleetSystem1703000000000 implements MigrationInterface {
  name = 'AddRetailerFleetSystem1703000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add RETAILER role to enum
    await queryRunner.query(`
      ALTER TYPE "public"."bus_station_employees_role_enum"
      ADD VALUE 'retailer'
    `);

    // Create employee_fleet_assignments table
    await queryRunner.query(`
      CREATE TABLE "employee_fleet_assignments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "employee_id" uuid NOT NULL,
        "fleet_id" uuid NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_employee_fleet_assignments" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_employee_fleet_assignments" UNIQUE ("employee_id", "fleet_id")
      )
    `);

    // Add foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "employee_fleet_assignments"
      ADD CONSTRAINT "FK_employee_fleet_assignments_employee"
      FOREIGN KEY ("employee_id") REFERENCES "bus_station_employees"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "employee_fleet_assignments"
      ADD CONSTRAINT "FK_employee_fleet_assignments_fleet"
      FOREIGN KEY ("fleet_id") REFERENCES "fleets"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    // Add issuer columns to orders table
    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD "issued_by_employee_id" uuid,
      ADD "issued_by_fleet_id" uuid
    `);

    // Add foreign key constraints for orders
    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD CONSTRAINT "FK_orders_issued_by_employee"
      FOREIGN KEY ("issued_by_employee_id") REFERENCES "bus_station_employees"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD CONSTRAINT "FK_orders_issued_by_fleet"
      FOREIGN KEY ("issued_by_fleet_id") REFERENCES "fleets"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    // Add issuer columns to fleet_tickets table
    await queryRunner.query(`
      ALTER TABLE "fleet_tickets"
      ADD "issued_by_employee_id" uuid,
      ADD "issued_by_fleet_id" uuid
    `);

    // Add foreign key constraints for fleet_tickets
    await queryRunner.query(`
      ALTER TABLE "fleet_tickets"
      ADD CONSTRAINT "FK_fleet_tickets_issued_by_employee"
      FOREIGN KEY ("issued_by_employee_id") REFERENCES "bus_station_employees"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "fleet_tickets"
      ADD CONSTRAINT "FK_fleet_tickets_issued_by_fleet"
      FOREIGN KEY ("issued_by_fleet_id") REFERENCES "fleets"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `);

    // Create indexes for performance
    await queryRunner.query(`
      CREATE INDEX "IDX_employee_fleet_assignments_employee_id"
      ON "employee_fleet_assignments" ("employee_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_employee_fleet_assignments_fleet_id"
      ON "employee_fleet_assignments" ("fleet_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_orders_issued_by_employee"
      ON "orders" ("issued_by_employee_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_orders_issued_by_fleet"
      ON "orders" ("issued_by_fleet_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_fleet_tickets_issued_by_employee"
      ON "fleet_tickets" ("issued_by_employee_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_fleet_tickets_issued_by_fleet"
      ON "fleet_tickets" ("issued_by_fleet_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_fleet_tickets_issued_by_fleet"`);
    await queryRunner.query(`DROP INDEX "IDX_fleet_tickets_issued_by_employee"`);
    await queryRunner.query(`DROP INDEX "IDX_orders_issued_by_fleet"`);
    await queryRunner.query(`DROP INDEX "IDX_orders_issued_by_employee"`);
    await queryRunner.query(`DROP INDEX "IDX_employee_fleet_assignments_fleet_id"`);
    await queryRunner.query(`DROP INDEX "IDX_employee_fleet_assignments_employee_id"`);

    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "fleet_tickets" DROP CONSTRAINT "FK_fleet_tickets_issued_by_fleet"`);
    await queryRunner.query(`ALTER TABLE "fleet_tickets" DROP CONSTRAINT "FK_fleet_tickets_issued_by_employee"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_orders_issued_by_fleet"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_orders_issued_by_employee"`);
    await queryRunner.query(`ALTER TABLE "employee_fleet_assignments" DROP CONSTRAINT "FK_employee_fleet_assignments_fleet"`);
    await queryRunner.query(`ALTER TABLE "employee_fleet_assignments" DROP CONSTRAINT "FK_employee_fleet_assignments_employee"`);

    // Drop columns
    await queryRunner.query(`ALTER TABLE "fleet_tickets" DROP COLUMN "issued_by_fleet_id"`);
    await queryRunner.query(`ALTER TABLE "fleet_tickets" DROP COLUMN "issued_by_employee_id"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "issued_by_fleet_id"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "issued_by_employee_id"`);

    // Drop table
    await queryRunner.query(`DROP TABLE "employee_fleet_assignments"`);

    // Note: Removing enum values is not supported in PostgreSQL
    // Manual intervention required to remove 'retailer' from enum
  }
}
```

---

These code examples provide a concrete foundation for implementing the retailer fleet ticket system. Each example follows TypeScript and NestJS best practices while maintaining consistency with the existing codebase structure.