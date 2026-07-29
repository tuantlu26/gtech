import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FleetTicket } from '../../ticket/entities/fleet-ticket.entity';
import { BusStationEmployee } from '../../employees/entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';

export enum OrderStatus {
  PENDING = 'Pending',
  PAID = 'Paid',
  CANCELLED = 'Cancelled',
}

export enum PaymentMethod {
  QR_CODE = 'QR_Code',
  CASH = 'Cash',
}

@Entity({
  name: 'orders',
})
export class Order {
  @ApiProperty({
    description: 'The unique identifier of the order',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Name of the customer', example: 'John Doe' })
  @Column()
  customer_name: string;

  @ApiProperty({
    description: 'Phone number of the customer',
    example: '0900000000',
    required: false,
  })
  @Column({ nullable: true })
  customer_phone?: string;

  @ApiProperty({
    description: 'Email address of the customer (optional)',
    example: 'john.doe@example.com',
    required: false,
  })
  @Column({ nullable: true })
  customer_email?: string;

  @ApiProperty({
    description: 'Total amount of the order',
    example: 150.75,
    type: Number,
  })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  total_amount: number;

  @ApiProperty({
    description: 'Status of the order',
    enum: OrderStatus,
    example: OrderStatus.PAID,
  })
  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PAID,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Payment method used for the order',
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CASH,
  })
  payment_method: PaymentMethod;

  @ApiProperty({
    description: 'Timestamp of when the order was created',
    example: '2023-01-01T12:00:00.000Z',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'Timestamp of when the order was last updated',
    example: '2023-01-01T12:30:00.000Z',
  })
  @UpdateDateColumn()
  updated_at: Date;

  @ApiPropertyOptional({ description: 'Employee who issued this order' })
  @Column({ nullable: true, name: 'issued_by_employee_id' })
  issued_by_employee_id?: string;

  @ApiPropertyOptional({ description: 'Fleet that issued this order' })
  @Column({ nullable: true, name: 'issued_by_fleet_id' })
  issued_by_fleet_id?: string;

  @ApiPropertyOptional({
    description: 'External system that issued this order',
  })
  @Column({ nullable: true, name: 'issued_by_system' })
  issued_by_system?: string;

  @ApiPropertyOptional({
    description: 'External system identifier or name',
  })
  @Column({ nullable: true, name: 'external_system_name' })
  external_system_name?: string;

  @ApiPropertyOptional({
    description: 'Reservation reference for ticket reservations',
    example: 'RES-202512300001',
  })
  @Column({ nullable: true, name: 'reservation_reference' })
  reservation_reference?: string;

  @ApiPropertyOptional({
    description: 'When the reservation expires (for orders with reserved tickets)',
    example: '2024-01-01T00:02:00Z',
  })
  @Column({
    type: 'timestamp',
    nullable: true,
    name: 'reservation_expires_at',
  })
  reservation_expires_at?: Date;

  @ApiPropertyOptional({ type: () => BusStationEmployee })
  @ManyToOne(() => BusStationEmployee)
  @JoinColumn({ name: 'issued_by_employee_id' })
  issued_by_employee?: BusStationEmployee;

  @ApiPropertyOptional({ type: () => Fleet })
  @ManyToOne(() => Fleet)
  @JoinColumn({ name: 'issued_by_fleet_id' })
  issued_by_fleet?: Fleet;

  @ApiProperty({
    description: 'List of fleet tickets associated with this order',
    type: () => [FleetTicket],
    isArray: true,
  })
  @OneToMany(() => FleetTicket, (ticket) => ticket.order)
  tickets: FleetTicket[];
}
