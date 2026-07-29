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
import { BusSchedule } from '../../bus-schedule/entities/bus-schedule.entity';
import { BusDropOff } from '../../bus-dropoff/entities/bus-dropoff.entity';
import { Order } from '../../order/entities/order.entity';
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';

export enum TicketStatus {
  RESERVED = 'reserved', // NEW: Temporarily held for payment
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  USED = 'used',
}

export enum SaleChannel {
  ONLINE = 'online',
  COUNTER = 'counter',
}

@Entity('fleet_tickets')
@Index(['bus_schedule_id', 'departure_date'])
@Index(['ticket_number'], { unique: true })
export class FleetTicket {
  @ApiProperty({ description: 'Unique identifier of the ticket' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Unique ticket number for reference' })
  @Column({ name: 'ticket_number', unique: true })
  ticket_number: string;

  @ApiProperty({ description: 'ID of the bus schedule' })
  @Column({ name: 'bus_schedule_id' })
  bus_schedule_id: string;

  @ApiProperty({ description: 'ID of the drop-off location' })
  @Column({ name: 'dropoff_id' })
  dropoff_id: string;

  @ApiProperty({ description: 'Date of departure' })
  @Column({ name: 'departure_date', type: 'date' })
  departure_date: Date;

  @ApiProperty({ description: 'Time of departure', example: '08:00:00' })
  @Column({ name: 'departure_time', type: 'time' })
  departure_time: string;

  @ApiProperty({ description: 'Ticket price', example: 150000 })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price: number;

  @ApiProperty({ description: 'Customer full name' })
  @Column({ name: 'customer_name' })
  customer_name: string;

  @ApiProperty({ description: 'Customer phone number' })
  @Column({ name: 'customer_phone' })
  customer_phone: string;

  @ApiPropertyOptional({ description: 'Customer email address' })
  @Column({ name: 'customer_email', nullable: true })
  customer_email?: string;

  @ApiProperty({
    description: 'Status of the ticket',
    enum: TicketStatus,
    default: TicketStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: TicketStatus,
    default: TicketStatus.ACTIVE,
  })
  status: TicketStatus;

  @ApiProperty({
    description: 'Sales channel',
    enum: SaleChannel,
    default: SaleChannel.ONLINE,
  })
  @Column({
    name: 'sale_channel',
    type: 'enum',
    enum: SaleChannel,
    default: SaleChannel.ONLINE,
  })
  sale_channel: SaleChannel;

  @ApiPropertyOptional({
    description: 'External order ID from booking service',
  })
  @Column({ name: 'external_order_id', nullable: true })
  external_order_id?: string;

  @ApiPropertyOptional({
    description: 'Order associated with this ticket',
    type: () => Order,
  })
  @ManyToOne(() => Order, (order) => order.tickets)
  @JoinColumn({ name: 'external_order_id' })
  order?: Order;

  @ApiPropertyOptional({ description: 'Additional notes for the ticket' })
  @Column({ nullable: true })
  notes?: string;

  @ApiPropertyOptional({ description: 'Employee who issued this ticket' })
  @Column({ nullable: true, name: 'issued_by_employee_id' })
  issued_by_employee_id?: string;

  @ApiPropertyOptional({ description: 'Fleet that issued this ticket' })
  @Column({ nullable: true, name: 'issued_by_fleet_id' })
  issued_by_fleet_id?: string;

  @ApiPropertyOptional({ type: () => BusStationEmployee })
  @ManyToOne(() => BusStationEmployee)
  @JoinColumn({ name: 'issued_by_employee_id' })
  issued_by_employee?: BusStationEmployee;

  @ApiPropertyOptional({ type: () => Fleet })
  @ManyToOne(() => Fleet)
  @JoinColumn({ name: 'issued_by_fleet_id' })
  issued_by_fleet?: Fleet;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'When the reservation expires (for RESERVED tickets)',
    example: '2024-01-01T00:02:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  reserved_until?: Date;

  @ApiPropertyOptional({
    description: 'Reference linking to booking system order',
    example: 'BO202412300001',
  })
  @Column({ nullable: true })
  reservation_reference?: string;

  @ApiProperty({
    description: 'Bus schedule information',
    type: () => BusSchedule,
  })
  @ManyToOne(() => BusSchedule, (schedule) => schedule.id)
  @JoinColumn({ name: 'bus_schedule_id' })
  bus_schedule: BusSchedule;

  @ApiProperty({
    description: 'Drop-off location information',
    type: () => BusDropOff,
  })
  @ManyToOne(() => BusDropOff, (dropoff) => dropoff.id)
  @JoinColumn({ name: 'dropoff_id' })
  dropoff: BusDropOff;
}
