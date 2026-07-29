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
import { Bus } from '../../bus/entities/bus.entity';
import { Place } from '../../places/entities/place.entity';
import { BusDropOff } from '../../bus-dropoff/entities/bus-dropoff.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ScheduleStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('bus_schedules')
export class BusSchedule {
  @ApiProperty({ description: 'Unique identifier of the bus schedule' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID of the associated bus' })
  @Column({ name: 'bus_id' })
  bus_id: string;

  @ApiProperty({ description: 'ID of the departure place' })
  @Column({ name: 'departure_place_id' })
  departure_place_id: number;

  @ApiProperty({
    description: 'Departure time of the bus schedule',
    example: '08:00:00',
  })
  @Column({ name: 'departure_time', type: 'time' })
  departure_time: string;

  @ApiPropertyOptional({
    description: 'Arrival time of the bus schedule',
    example: '12:00:00',
  })
  @Column({ name: 'arrival_time', type: 'time', nullable: true })
  arrival_time?: string;

  @ApiPropertyOptional({
    description: 'Days of week (array of numbers: 0-6, where 0 is Sunday)',
    example: [1, 2, 3, 4, 5],
    type: [Number],
    isArray: true,
    nullable: true,
  })
  @Column({ name: 'days_of_week', type: 'json', nullable: true })
  days_of_week?: number[];

  @ApiPropertyOptional({
    description: 'Base price for this schedule',
    example: 150000,
  })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price?: number;

  @ApiPropertyOptional({
    description: 'Number of available seats for this schedule',
    example: 45,
  })
  @Column({ name: 'available_seats', nullable: true })
  available_seats?: number;

  @ApiProperty({
    description: 'Status of the schedule',
    enum: ScheduleStatus,
    default: ScheduleStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: ScheduleStatus,
    default: ScheduleStatus.ACTIVE,
  })
  status: ScheduleStatus;

  @ApiPropertyOptional({
    description: 'Additional notes for this schedule',
  })
  @Column({ nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'Whether the schedule is active and available for booking',
    example: true,
    default: true,
  })
  @Column({ default: true, name: 'is_active' })
  is_active: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @ApiProperty({
    description: 'Bus information including fleet details',
    type: () => Bus,
  })
  @ManyToOne(() => Bus, (bus) => bus.schedules)
  @JoinColumn({ name: 'bus_id' })
  bus: Bus;

  @ApiProperty({
    description: 'Departure place information',
    type: () => Place,
  })
  @ManyToOne(() => Place)
  @JoinColumn({ name: 'departure_place_id' })
  departure_place: Place;

  @ApiProperty({
    description: 'Available drop-off locations for this schedule',
    type: () => [BusDropOff],
    isArray: true,
  })
  @OneToMany(() => BusDropOff, (dropoff) => dropoff.bus_schedule)
  dropoffs: BusDropOff[];
}
