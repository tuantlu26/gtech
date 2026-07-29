import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BusOrder } from './bus-order.entity';

export enum TicketStatus {
  PENDING = 'pending',
  RESERVED = 'reserved',
  ACTIVE = 'active',
  USED = 'used',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

@Entity('bus_tickets')
export class BusTicket {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the ticket',
  })
  id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Reference to the bus order',
  })
  bus_order_id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @ApiProperty({
    example: 'TKT-20241230-0001',
    description: 'The unique ticket number',
  })
  ticket_number: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @ApiProperty({
    example: 'EXT-TKT-12345',
    description: 'External system ticket ID',
  })
  external_ticket_id?: string;

  @Column({ type: 'varchar', length: 100 })
  @ApiProperty({
    example: 'schedule-uuid-here',
    description: 'Bus schedule ID from external system',
  })
  bus_schedule_id: string;

  @Column({ type: 'varchar', length: 100 })
  @ApiProperty({
    example: 'dropoff-uuid-here',
    description: 'Dropoff location ID from external system',
  })
  dropoff_id: string;

  @Column({ type: 'date' })
  @ApiProperty({
    example: '2024-12-30',
    description: 'Departure date',
  })
  departure_date: string;

  @Column({ type: 'integer', default: 1 })
  @ApiProperty({
    example: 1,
    description: 'Number of seats/quantity',
  })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  @ApiProperty({
    example: 125000,
    description: 'Price per ticket in VND',
  })
  price: number;

  @Column({
    type: 'enum',
    enum: TicketStatus,
    default: TicketStatus.PENDING,
  })
  @ApiProperty({
    example: 'active',
    enum: TicketStatus,
    description: 'Current status of the ticket',
  })
  status: TicketStatus;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @ApiProperty({
    example: 'One Way',
    description: 'Type of ticket',
  })
  ticket_type?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @ApiProperty({
    example: 'Hà Nội Central Station',
    description: 'Departure location name',
  })
  departure_location?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @ApiProperty({
    example: 'Ninh Bình Bus Station',
    description: 'Arrival location name',
  })
  arrival_location?: string;

  @Column({ type: 'time', nullable: true })
  @ApiProperty({
    example: '08:00:00',
    description: 'Departure time',
  })
  departure_time?: string;

  @Column({ type: 'time', nullable: true })
  @ApiProperty({
    example: '10:30:00',
    description: 'Arrival time',
  })
  arrival_time?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  @ApiProperty({
    example: 'A12',
    description: 'Seat number',
  })
  seat_number?: string;

  @Column({ type: 'json', nullable: true })
  @ApiProperty({
    description: 'External ticket response data',
  })
  external_ticket_data?: any;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the ticket was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the ticket was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => BusOrder, (order) => order.tickets)
  @JoinColumn({ name: 'bus_order_id' })
  bus_order: BusOrder;
}
