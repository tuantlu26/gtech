import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SyncStatus {
  PENDING = 'pending',
  SYNCED = 'synced',
  ERROR = 'error',
  CONFLICT = 'conflict',
}

@Entity('device_area_syncs')
@Index(['device_area_id'])
@Index(['external_id'])
@Index(['sync_status'])
@Index(['external_id', 'device_id'], { unique: true })
export class DeviceAreaSync {
  @ApiProperty({ description: 'Unique identifier of the sync record' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Device area ID' })
  @Column({ name: 'device_area_id' })
  device_area_id: string;

  @ApiProperty({
    description: 'External device ID (e.g., HIKVision area ID)',
    example: '48',
  })
  @Column({ name: 'external_id' })
  external_id: string;

  @ApiPropertyOptional({
    description: 'External device GUID (e.g., HIKVision area GUID)',
    example: '6958894FDD4B4E1ABDF152A04FB72276',
  })
  @Column({ name: 'external_guid', nullable: true })
  external_guid?: string;

  @ApiPropertyOptional({
    description: 'Full external device response data for debugging',
  })
  @Column({ name: 'external_data', type: 'jsonb', nullable: true })
  external_data?: Record<string, any>;

  @ApiProperty({
    description: 'Sync status',
    enum: SyncStatus,
    default: SyncStatus.PENDING,
  })
  @Column({
    name: 'sync_status',
    type: 'enum',
    enum: SyncStatus,
    default: SyncStatus.PENDING,
  })
  sync_status: SyncStatus;

  @ApiProperty({ description: 'Device ID this sync belongs to' })
  @Column({ name: 'device_id' })
  device_id: string;

  @ApiProperty({ description: 'Last successful sync timestamp' })
  @Column({ name: 'last_sync_at', default: () => 'NOW()' })
  last_sync_at: Date;

  @ApiPropertyOptional({ description: 'Sync error message if status is error' })
  @Column({ name: 'sync_error', type: 'text', nullable: true })
  sync_error?: string;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
