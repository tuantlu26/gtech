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
import { FoodCourtTable } from './food-court-table.entity';
import { IBidvGenerateQrCodeRes } from 'src/bidv-openapi/interfaces/bidv-openapi.interface';

export enum DeliveryType {
  SELF_PICKUP = 'self_pickup',
  TABLE_DELIVERY = 'table_delivery',
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  CARD = 'card',
  E_WALLET = 'e_wallet',
  CASH = 'cash',
}

@Entity('food_orders')
export class FoodOrder {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food order',
  })
  id: string;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({
    example: 1,
    description:
      'The user ID who placed the order (nullable for anonymous orders)',
    required: false,
  })
  user_id?: number;

  @Column({ type: 'uuid', nullable: true })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The food court table ID (nullable for takeaway orders)',
  })
  food_court_table_id?: string;

  @Column({ unique: true, type: 'varchar', length: 50 })
  @ApiProperty({
    example: 'FC-20240101-0001',
    description: 'The unique order number',
  })
  order_number: string;

  @Column({
    type: 'enum',
    enum: DeliveryType,
    default: DeliveryType.SELF_PICKUP,
  })
  @ApiProperty({
    example: 'table_delivery',
    enum: DeliveryType,
    description: 'The delivery type for the order',
  })
  delivery_type: DeliveryType;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Please make it less spicy',
    description: 'Special instructions for the order',
  })
  special_instructions?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @ApiProperty({
    example: 250000,
    description: 'The total amount of the order in VND',
  })
  total_amount: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  @ApiProperty({
    example: 'pending',
    enum: OrderStatus,
    description: 'The current status of the order',
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  @ApiProperty({
    example: 'pending',
    enum: PaymentStatus,
    description: 'The payment status of the order',
  })
  payment_status: PaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  @ApiProperty({
    example: 'card',
    enum: PaymentMethod,
    description: 'The payment method used for the order',
  })
  payment_method?: PaymentMethod;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  @ApiProperty({
    example: '2024-01-01T10:00:00Z',
    description: 'When the order was placed',
  })
  ordered_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:30:00Z',
    description: 'Estimated time when order will be ready',
  })
  estimated_ready_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:35:00Z',
    description: 'When the order was completed',
  })
  completed_at?: Date;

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

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food order was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food order was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => FoodCourtTable, (table) => table.food_orders, {
    nullable: true,
  })
  @JoinColumn({ name: 'food_court_table_id' })
  food_court_table?: FoodCourtTable;

  @OneToMany('MerchantOrder', 'food_order')
  merchant_orders: any[];

  @OneToMany('OrderStatusHistory', 'food_order')
  status_history: any[];
}
