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
import { FoodOrder, OrderStatus } from './food-order.entity';
import { Merchant } from './merchant.entity';

@Entity('merchant_orders')
export class MerchantOrder {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant order',
  })
  id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The food order ID this merchant order belongs to',
  })
  food_order_id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The merchant ID this order is for',
  })
  merchant_id: string;

  @Column({ type: 'varchar', length: 50 })
  @ApiProperty({
    example: 'M-123e4567-0001',
    description: 'The merchant-specific order number',
  })
  merchant_order_number: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @ApiProperty({
    example: 125000,
    description: 'The subtotal amount for this merchant in VND',
  })
  subtotal_amount: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  @ApiProperty({
    example: 'pending',
    enum: OrderStatus,
    description: 'The current status of the merchant order',
  })
  status: OrderStatus;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:30:00Z',
    description: 'Estimated time when this merchant order will be ready',
  })
  estimated_ready_at?: Date;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:35:00Z',
    description: 'When this merchant order was ready',
  })
  ready_at?: Date;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the merchant order was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the merchant order was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => FoodOrder, (order) => order.merchant_orders)
  @JoinColumn({ name: 'food_order_id' })
  food_order: FoodOrder;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchant_orders)
  @JoinColumn({ name: 'merchant_id' })
  merchant: Merchant;

  @OneToMany('OrderItem', 'merchant_order')
  order_items: any[];

  @OneToMany('OrderStatusHistory', 'merchant_order')
  status_history: any[];
}
