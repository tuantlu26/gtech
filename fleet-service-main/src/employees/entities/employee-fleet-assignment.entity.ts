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
