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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IdentityGroup } from '../../identity-classification/entities/identity-group.entity';

export enum VehicleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  EXPIRED = 'expired',
}

@Entity('vehicles')
@Index(['license_plate'], { unique: true })
@Index(['identity_group_id'])
@Index(['fleet_id'])
export class Vehicle {
  @ApiProperty({
    description: 'Unique identifier of the vehicle',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Name of the vehicle',
    example: 'Xe buýt tuyến 101',
  })
  @Column({ name: 'name' })
  name: string;

  @ApiProperty({
    description: 'License plate number of the vehicle',
    example: '51F-123.45',
  })
  @Column({ name: 'license_plate', unique: true })
  license_plate: string;

  @ApiProperty({
    description: 'Activity start date when the vehicle becomes active',
    example: '2025-06-26T14:20:39.000Z',
  })
  @Column({ name: 'activity_start_date', type: 'timestamp' })
  activity_start_date: Date;

  @ApiProperty({
    description: 'Expiry date when the vehicle access expires',
    example: '2025-07-26T23:59:59.000Z',
  })
  @Column({ name: 'expiry_date', type: 'timestamp' })
  expiry_date: Date;

  @ApiProperty({
    description: 'Identity group ID that this vehicle belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Column({ name: 'identity_group_id' })
  identity_group_id: string;

  @ApiPropertyOptional({
    description: 'Customer name associated with this vehicle',
    example: 'Công ty TNHH ABC',
  })
  @Column({ name: 'customer_name', nullable: true })
  customer_name?: string;

  @ApiPropertyOptional({
    description: 'Customer phone number',
    example: '+84901234567',
  })
  @Column({ name: 'customer_phone', nullable: true })
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'contact@company.com',
  })
  @Column({ name: 'customer_email', nullable: true })
  customer_email?: string;

  @ApiProperty({
    description: 'Current status of the vehicle',
    enum: VehicleStatus,
    example: VehicleStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: VehicleStatus,
    default: VehicleStatus.ACTIVE,
  })
  status: VehicleStatus;

  @ApiPropertyOptional({
    description: 'Additional notes about the vehicle',
    example: 'Special access required for maintenance area',
  })
  @Column({ type: 'text', nullable: true })
  notes?: string;

  @ApiPropertyOptional({
    description: 'Fleet ID if the vehicle belongs to a specific fleet',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Column({ name: 'fleet_id', nullable: true })
  fleet_id?: string;

  @ApiProperty({
    description: 'Whether the vehicle record is active',
    default: true,
  })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-03-20T10:00:00Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-03-20T10:00:00Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @ApiProperty({
    description: 'Identity group information',
    type: () => IdentityGroup,
  })
  @ManyToOne(() => IdentityGroup, (identityGroup) => identityGroup.id)
  @JoinColumn({ name: 'identity_group_id' })
  identity_group: IdentityGroup;
}
