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
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../auth/entities/user.entity';
import { Place } from '../../places/entities/place.entity';
import { IBidvGenerateQrCodeRes } from 'src/bidv-openapi/interfaces/bidv-openapi.interface';

export enum BusOrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum PaymentMethod {
  CASH = 'Cash',
  QR_CODE = 'QR_Code',
  CARD = 'card',
  BANK_TRANSFER = 'bank_transfer',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum ReservationStatus {
  RESERVED = 'reserved',
  ACTIVATED = 'activated',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('bus_orders')
export class BusOrder {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the bus order',
  })
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @ApiProperty({
    example: 'BO202412300001',
    description: 'The unique order number',
  })
  order_number: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @ApiProperty({
    example: 'EXT-ORD-12345',
    description: 'External system order ID',
  })
  external_order_id?: string;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({
    example: 1,
    description:
      'The user ID who placed the order (nullable for external orders)',
    required: false,
  })
  user_id?: number;

  @Column({ type: 'varchar', length: 255 })
  @ApiProperty({
    example: 'John Doe',
    description: 'Customer name',
  })
  customer_name: string;

  @Column({ type: 'varchar', length: 20 })
  @ApiProperty({
    example: '+84901234567',
    description: 'Customer phone number',
  })
  customer_phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Customer email address',
  })
  customer_email?: string;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    default: PaymentMethod.CASH,
  })
  @ApiProperty({
    example: 'Cash',
    enum: PaymentMethod,
    description: 'Payment method used for the order',
  })
  payment_method: PaymentMethod;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  @ApiProperty({
    example: 'pending',
    enum: PaymentStatus,
    description: 'Payment status of the order',
  })
  payment_status: PaymentStatus;

  @Column({
    type: 'enum',
    enum: BusOrderStatus,
    default: BusOrderStatus.PENDING,
  })
  @ApiProperty({
    example: 'pending',
    enum: BusOrderStatus,
    description: 'Current status of the order',
  })
  status: BusOrderStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  @ApiProperty({
    example: 250000,
    description: 'Total amount of the order in VND',
  })
  total_amount: number;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Please call before departure',
    description: 'Special notes or instructions',
  })
  notes?: string;

  @Column({ type: 'json', nullable: true })
  @ApiProperty({
    description: 'External system response data',
  })
  external_response_data?: any;

  @Column({ type: 'json', nullable: true })
  payment_response_data?: IBidvGenerateQrCodeRes;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    example: '2024-01-01T00:02:00Z',
    description: 'When the QR code expires (2 minutes from creation)',
  })
  qr_code_expires_at?: Date;

  @Column({ nullable: true })
  customer_id: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @ApiProperty({
    description: 'Reservation reference for fleet service tickets',
    example: 'BO202412300001',
  })
  reservation_reference?: string;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    description: 'When the ticket reservation expires',
    example: '2024-01-01T00:02:00Z',
  })
  reservation_expires_at?: Date;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    nullable: true,
  })
  @ApiProperty({
    description: 'Status of ticket reservation',
    enum: ReservationStatus,
  })
  reservation_status?: ReservationStatus;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({
    example: 1,
    description: 'Departure place ID',
    required: false,
  })
  departure_place_id?: number;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({
    example: 2,
    description: 'Arrival place ID',
    required: false,
  })
  arrival_place_id?: number;

  @Column({ type: 'date', nullable: true })
  @ApiProperty({
    example: '2024-12-30',
    description: 'Departure date for the bus order',
    required: false,
  })
  departure_date?: string;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the bus order was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the bus order was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Place, { nullable: true })
  @JoinColumn({ name: 'departure_place_id' })
  departure_place?: Place;

  @ManyToOne(() => Place, { nullable: true })
  @JoinColumn({ name: 'arrival_place_id' })
  arrival_place?: Place;

  @OneToMany('BusTicket', 'bus_order')
  tickets: any[];
}
