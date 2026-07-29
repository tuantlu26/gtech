import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { EmployeeFleetAssignment } from './employee-fleet-assignment.entity';
import { DeviceDepartment } from '../../devices/device-department/entities/device-department.entity';

export enum EmployeeRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator',
  RETAILER = 'retailer',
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

  @Column({ nullable: true })
  phoneNumber?: string;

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

  @Column({ name: 'department_id', nullable: true })
  department_id?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.employee)
  fleet_assignments: EmployeeFleetAssignment[];

  @ManyToOne(() => DeviceDepartment, (department) => department.employees)
  @JoinColumn({ name: 'department_id' })
  department?: DeviceDepartment;
}
