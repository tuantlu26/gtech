import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BusStationEmployee } from '../../../employees/entities/bus-station-employee.entity';

@Entity('device_departments')
@Index(['parent_department_id'])
export class DeviceDepartment {
  @ApiProperty({ description: 'Unique identifier of the device department' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description:
      'Department name (1-100 characters, no special chars /\\."?*<>|)',
    example: 'IT Operations',
  })
  @Column({
    name: 'department_name',
    type: 'varchar',
    length: 100,
  })
  department_name: string;

  @ApiPropertyOptional({
    description: 'Department description',
    example: 'Responsible for IT infrastructure and device management',
  })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiPropertyOptional({ description: 'Parent department ID for hierarchy' })
  @Column({ name: 'parent_department_id', nullable: true })
  parent_department_id?: string;

  @ApiProperty({
    description: 'Hierarchy path as array for efficient queries',
    example: ['root-dept-id', 'parent-dept-id', 'current-dept-id'],
  })
  @Column({ name: 'hierarchy_path', type: 'varchar', array: true, default: [] })
  hierarchy_path: string[];

  @ApiProperty({
    description: 'Sequence index for ordering departments',
    example: 1,
  })
  @Column({ name: 'sequence_index', default: 0 })
  sequence_index: number;

  @ApiProperty({
    description: 'Whether the department is active',
    default: true,
  })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Self-referencing relationships for tree structure
  @ManyToOne(() => DeviceDepartment, (department) => department.children)
  @JoinColumn({ name: 'parent_department_id' })
  parent?: DeviceDepartment;

  @OneToMany(() => DeviceDepartment, (department) => department.parent)
  children: DeviceDepartment[];

  // Relationship with employees
  @OneToMany(() => BusStationEmployee, (employee) => employee.department)
  employees: BusStationEmployee[];
}
