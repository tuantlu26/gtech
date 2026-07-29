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
import { BusSchedule } from '../../bus-schedule/entities/bus-schedule.entity';
import { Place } from '../../places/entities/place.entity';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('bus_dropoffs')
@Index(['bus_schedule_id', 'arrival_place_id'], { unique: true })
export class BusDropOff {
  @ApiProperty({ description: 'Unique identifier of the bus dropoff' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID of the associated bus schedule' })
  @Column({ name: 'bus_schedule_id' })
  bus_schedule_id: string;

  @ApiProperty({ description: 'ID of the arrival place' })
  @Column({ name: 'arrival_place_id' })
  arrival_place_id: number;

  @ApiPropertyOptional({
    description: 'Name of the dropoff location',
    nullable: true,
  })
  @Column({ name: 'location_name', type: 'varchar', nullable: true })
  location_name?: string;

  @ApiPropertyOptional({
    description:
      'Duration in minutes from departure time to reach this dropoff location',
    example: 90,
  })
  @Column({ name: 'duration_minutes', type: 'int', nullable: true })
  duration_minutes?: number;

  @ApiProperty({
    description: 'Ticket price for this dropoff location',
    example: 150000,
  })
  @Column({
    name: 'ticket_price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  ticket_price: number;

  @ApiProperty({
    description: 'Order of the dropoff location in the schedule',
    example: 1,
  })
  @Column({ name: 'dropoff_order', type: 'int' })
  dropoff_order: number;

  @ApiProperty({
    description: 'Whether this dropoff is active',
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

  @ApiProperty({
    description: 'Associated bus schedule',
    type: () => BusSchedule,
  })
  @ManyToOne(() => BusSchedule, (schedule) => schedule.dropoffs)
  @JoinColumn({ name: 'bus_schedule_id' })
  bus_schedule: BusSchedule;

  @ApiProperty({
    description: 'Arrival place information for this drop-off location',
    type: () => Place,
  })
  @ManyToOne(() => Place)
  @JoinColumn({ name: 'arrival_place_id' })
  arrival_place: Place;

  @ApiPropertyOptional({
    description: 'Calculated arrival time based on departure time and duration',
    example: '10:30:00',
  })
  arrival_time?: string;

  @ApiPropertyOptional({
    description:
      'Calculated arrival date (always included for API consistency)',
    example: '2024-12-26',
  })
  arrival_date?: string;

  /**
   * Calculate arrival time and date based on departure time and duration
   * @param departureTime - Departure time in HH:mm:ss format
   * @param departureDate - Optional departure date in YYYY-MM-DD format
   * @returns Object with calculated arrival time and date information
   */
  calculateArrivalTime(
    departureTime: string,
    departureDate?: string,
  ): { arrival_time: string; arrival_date: string } {
    if (!this.duration_minutes || !departureTime) {
      const baseDateStr =
        departureDate || new Date().toISOString().split('T')[0];
      return { arrival_time: departureTime, arrival_date: baseDateStr };
    }

    // Use provided departure date or default to today
    const baseDateStr = departureDate || new Date().toISOString().split('T')[0];
    const departureDateTime = new Date(`${baseDateStr}T${departureTime}`);
    const arrivalDateTime = new Date(
      departureDateTime.getTime() + this.duration_minutes * 60000,
    );

    const arrivalTime = arrivalDateTime.toTimeString().slice(0, 8);
    const arrivalDate = arrivalDateTime.toISOString().split('T')[0];

    return { arrival_time: arrivalTime, arrival_date: arrivalDate };
  }

  // Legacy property for backward compatibility
  @ApiProperty({
    description: 'Legacy property - use bus_schedule instead',
    type: () => BusSchedule,
    deprecated: true,
  })
  get schedule(): BusSchedule {
    return this.bus_schedule;
  }
}
