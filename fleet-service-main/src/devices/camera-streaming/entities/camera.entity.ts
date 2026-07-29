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
import { DeviceArea } from '../../device-area/entities/device-area.entity';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { CameraType } from '../../shared/enums/camera-type.enum';

@Entity('cameras')
@Index(['ip'])
@Index(['name'])
@Index(['is_active'])
export class Camera {
  @ApiProperty({ description: 'Unique identifier of the camera' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Camera name',
    example: 'Camera 213',
  })
  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({
    description: 'Camera IP address',
    example: '192.168.1.213',
  })
  @Column({ name: 'ip', type: 'varchar', length: 255 })
  ip: string;

  @ApiProperty({
    description: 'Camera port number',
    example: 554,
    default: 554,
  })
  @Column({ name: 'port', default: 554 })
  port: number;

  @ApiProperty({
    description: 'Username for camera authentication',
    example: 'admin',
  })
  @Column({ name: 'username', type: 'varchar', length: 100 })
  username: string;

  @ApiProperty({
    description: 'Password for camera authentication',
  })
  @Column({ name: 'password', type: 'varchar', length: 255 })
  password: string;

  @ApiProperty({
    description: 'RTSP stream path',
    example: '/stream',
  })
  @Column({ name: 'path', type: 'varchar', length: 255 })
  path: string;

  @ApiProperty({
    description: 'Camera brand',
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
    description: 'Camera type',
    enum: CameraType,
    example: CameraType.IP_CAMERA_WITH_RECORDER,
  })
  @Column({
    type: 'enum',
    enum: CameraType,
    default: CameraType.NORMAL_CAMERA,
  })
  camera_type: CameraType;

  @ApiPropertyOptional({
    description: 'Device area ID where camera is located',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Column({ name: 'device_area_id', nullable: true })
  device_area_id?: string;

  @ApiPropertyOptional({
    description: 'Encoding device ID that manages this camera',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Column({ name: 'encoding_device_id', nullable: true })
  encoding_device_id?: string;

  @ApiPropertyOptional({
    description: 'Camera model information',
  })
  @Column({
    name: 'model',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  model?: string;

  @ApiPropertyOptional({
    description: 'Camera resolution',
    example: '1920x1080',
  })
  @Column({
    name: 'resolution',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  resolution?: string;

  @ApiPropertyOptional({
    description: 'Camera frame rate',
    example: 30,
  })
  @Column({ name: 'frame_rate', nullable: true })
  frame_rate?: number;

  @ApiProperty({
    description: 'Whether the camera is active',
    default: true,
  })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @ApiProperty({ description: 'Whether the camera is currently streaming' })
  @Column({ name: 'is_streaming', default: false })
  is_streaming: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @ManyToOne(() => EncodingDevice, (device) => device.cameras, {
    nullable: true,
  })
  @JoinColumn({ name: 'encoding_device_id' })
  encoding_device?: EncodingDevice;

  @ManyToOne(() => DeviceArea, {
    nullable: true,
  })
  @JoinColumn({ name: 'device_area_id' })
  device_area?: DeviceArea;

  // Computed property for RTSP URL
  getRtspUrl(): string {
    const encodedPassword = encodeURIComponent(this.password);
    return `rtsp://${this.username}:${encodedPassword}@${this.ip}:${this.port}${this.path}`;
  }
}
