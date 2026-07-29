import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { BusSchedule } from '../../bus-schedule/entities/bus-schedule.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UploadedImage } from '../../shared/services/file.service';

export enum BusType {
  BED = 'bed',
  CHAIR = 'chair',
  LIMOUSINE = 'limousine',
}

@Entity('buses')
export class Bus {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the bus',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: '51F-123.45',
    description: 'The license plate number of the bus',
  })
  @Column({ name: 'license_plate', unique: true })
  license_plate: string;

  @ApiProperty({
    example: 'Hyundai',
    description: 'The brand/manufacturer of the bus',
  })
  @Column()
  brand: string;

  @ApiProperty({
    example: 'County',
    description: 'The model of the bus',
  })
  @Column()
  model: string;

  @ApiProperty({
    example: BusType.CHAIR,
    description: 'The type of the bus',
    enum: BusType,
    enumName: 'BusType',
  })
  @Column({
    type: 'enum',
    enum: BusType,
    name: 'bus_type',
    default: BusType.CHAIR,
  })
  bus_type: BusType;

  @ApiProperty({
    example: 45,
    description: 'The number of seats in the bus',
  })
  @Column({ name: 'seat_count' })
  seats: number;

  @ApiPropertyOptional({
    example: 'Air-conditioned bus with WiFi',
    description: 'Additional description or features of the bus',
  })
  @Column({ nullable: true })
  description: string;

  @ApiPropertyOptional({
    description: 'Array of uploaded images with different sizes',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @Column({ type: 'jsonb', nullable: true })
  images: UploadedImage[] | null;

  @ApiProperty({
    example: true,
    description: 'Whether the bus is active and available for service',
    default: true,
  })
  @Column({ default: true, name: 'is_active' })
  is_active: boolean;

  @ApiProperty({
    description: 'The fleet this bus belongs to with complete fleet details',
    type: () => Fleet,
  })
  @ManyToOne(() => Fleet, (fleet) => fleet.buses)
  @JoinColumn({ name: 'fleet_id' })
  fleet: Fleet;

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The UUID of the fleet this bus belongs to',
  })
  @Column({ name: 'fleet_id' })
  fleet_id: string;

  @ApiProperty({
    type: () => [BusSchedule],
    description: 'The schedules associated with this bus',
  })
  @OneToMany(() => BusSchedule, (schedule) => schedule.bus)
  schedules: BusSchedule[];

  @ApiProperty({
    example: '2024-03-20T10:00:00Z',
    description: 'The date when the bus was created',
  })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({
    example: '2024-03-20T10:00:00Z',
    description: 'The date when the bus was last updated',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
