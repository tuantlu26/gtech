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
import { MerchantOrder } from './merchant-order.entity';
import { FoodItem } from './food-item.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the order item',
  })
  id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The merchant order ID this item belongs to',
  })
  merchant_order_id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The food item ID for this order item',
  })
  food_item_id: string;

  @Column({ type: 'integer' })
  @ApiProperty({
    example: 2,
    description: 'The quantity of this food item ordered',
  })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @ApiProperty({
    example: 85000,
    description: 'The unit price of the food item in VND',
  })
  unit_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @ApiProperty({
    example: 170000,
    description: 'The total price for this order item (unit_price * quantity)',
  })
  total_price: number;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Extra vegetables, no cilantro',
    description: 'Special instructions for this specific item',
  })
  special_instructions?: string;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the order item was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the order item was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => MerchantOrder, (order) => order.order_items)
  @JoinColumn({ name: 'merchant_order_id' })
  merchant_order: MerchantOrder;

  @ManyToOne(() => FoodItem, (item) => item.order_items)
  @JoinColumn({ name: 'food_item_id' })
  food_item: FoodItem;
}
