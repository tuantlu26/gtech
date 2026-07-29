import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../auth/entities/user.entity';
import { FoodOrder } from './food-order.entity';
import { MerchantOrder } from './merchant-order.entity';

@Entity('order_status_history')
export class OrderStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the status history record',
  })
  id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The food order ID this status change belongs to',
  })
  food_order_id: string;

  @Column({ type: 'uuid', nullable: true })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description:
      'The merchant order ID (nullable for food order level changes)',
  })
  merchant_order_id?: string;

  @Column({ type: 'varchar', length: 50 })
  @ApiProperty({
    example: 'confirmed',
    description: 'The status that was set',
  })
  status: string;

  @Column({ type: 'integer', nullable: true })
  @ApiProperty({
    example: 1,
    description:
      'The user ID who changed the status (nullable for system changes)',
  })
  changed_by?: number;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Order confirmed by merchant',
    description: 'Additional notes about the status change',
  })
  notes?: string;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the status change occurred',
  })
  created_at: Date;

  @ManyToOne(() => FoodOrder, (order) => order.status_history)
  @JoinColumn({ name: 'food_order_id' })
  food_order: FoodOrder;

  @ManyToOne(() => MerchantOrder, (order) => order.status_history, {
    nullable: true,
  })
  @JoinColumn({ name: 'merchant_order_id' })
  merchant_order?: MerchantOrder;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'changed_by' })
  changed_by_user?: User;
}
