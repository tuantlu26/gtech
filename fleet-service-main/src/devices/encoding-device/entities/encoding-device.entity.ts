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
import { DeviceArea } from '../../device-area/entities/device-area.entity';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';

export enum AccessProtocol {
  HIKVISION_PRIVATE = 'hikvision_private',
  ONVIF = 'onvif',
  GB28181 = 'gb28181',
  RTSP = 'rtsp',
}

@Entity('encoding_devices')
@Index(['device_address'])
@Index(['device_name'])
@Index(['brand'])
@Index(['is_active'])
export class EncodingDevice {
  @ApiProperty({ description: 'Unique identifier of the encoding device' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Device brand',
    enum: DeviceBrand,
    example: DeviceBrand.HIKVISION,
  })
  @Column({
    type: 'enum',
    enum: DeviceBrand,
    default: DeviceBrand.HIKVISION,
  })
  brand: DeviceBrand;

  @ApiProperty({
    description: 'Access protocol used by the device',
    enum: AccessProtocol,
    example: AccessProtocol.HIKVISION_PRIVATE,
  })
  @Column({
    name: 'access_protocol',
    type: 'enum',
    enum: AccessProtocol,
    default: AccessProtocol.HIKVISION_PRIVATE,
  })
  access_protocol: AccessProtocol;

  @ApiProperty({
    description: 'Device IP address or domain name',
    example: '192.168.1.100',
  })
  @Column({ name: 'device_address', type: 'varchar', length: 255 })
  device_address: string;

  @ApiProperty({
    description: 'Whether encrypted connection is enabled',
    default: false,
  })
  @Column({ name: 'encrypted_add', default: false })
  encrypted_add: boolean;

  @ApiPropertyOptional({
    description: 'Encryption key for secure connection',
  })
  @Column({
    name: 'encryption_key',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  encryption_key?: string;

  @ApiProperty({
    description: 'Device port number',
    example: 8000,
    default: 8000,
  })
  @Column({ name: 'device_port', default: 8000 })
  device_port: number;

  @ApiProperty({
    description: 'Whether port mapping is enabled',
    default: false,
  })
  @Column({ name: 'mapped_port', default: false })
  mapped_port: boolean;

  @ApiPropertyOptional({
    description: 'Mapped port number when port mapping is enabled',
    example: 8000,
  })
  @Column({ name: 'mapped_port_number', nullable: true })
  mapped_port_number?: number;

  @ApiProperty({
    description: 'Whether to verify stream encryption key',
    default: false,
  })
  @Column({ name: 'verify_stream_encryption_key', default: false })
  verify_stream_encryption_key: boolean;

  @ApiProperty({
    description: 'Device name',
    example: 'Entrance Camera Device',
  })
  @Column({ name: 'device_name', type: 'varchar', length: 255 })
  device_name: string;

  @ApiProperty({
    description: 'Username for device authentication',
    example: 'admin',
  })
  @Column({ name: 'user_name', type: 'varchar', length: 100 })
  user_name: string;

  @ApiProperty({
    description: 'Password for device authentication',
  })
  @Column({ name: 'password', type: 'varchar', length: 255 })
  password: string;

  @ApiPropertyOptional({
    description: 'Device model information',
  })
  @Column({
    name: 'model',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  model?: string;

  @ApiPropertyOptional({
    description: 'Device firmware version',
  })
  @Column({
    name: 'firmware_version',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  firmware_version?: string;

  @ApiPropertyOptional({
    description: 'Device serial number',
  })
  @Column({
    name: 'serial_number',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  serial_number?: string;

  @ApiPropertyOptional({
    description: 'Device MAC address',
  })
  @Column({
    name: 'mac_address',
    type: 'varchar',
    length: 17,
    nullable: true,
  })
  mac_address?: string;

  @ApiProperty({
    description: 'Whether the device is active',
    default: true,
  })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @ApiProperty({ description: 'Connection status of the device' })
  @Column({ name: 'is_connected', default: false })
  is_connected: boolean;

  @ApiPropertyOptional({ description: 'Last connection test timestamp' })
  @Column({
    name: 'last_connection_test',
    type: 'timestamp',
    nullable: true,
  })
  last_connection_test?: Date;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'Device area ID that this encoding device belongs to',
  })
  @Column({ name: 'device_area_id', nullable: true })
  device_area_id?: string;

  // Relationships
  @ApiPropertyOptional({
    description: 'Device area that this encoding device belongs to',
    type: () => DeviceArea,
  })
  @ManyToOne(() => DeviceArea, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'device_area_id' })
  device_area?: DeviceArea;

  @ApiProperty({
    description: 'Cameras managed by this encoding device',
  })
  @OneToMany('Camera', 'encoding_device')
  cameras: any[];
}
