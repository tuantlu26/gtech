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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Merchant } from './merchant.entity';
import { UploadedImage } from '../../shared/services/file.service';
import { FoodTag } from '../enums/food-tag.enum';

@Entity('food_items')
export class FoodItem {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food item',
  })
  id: string;

  @Column({ type: 'uuid' })
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The merchant ID this food item belongs to',
  })
  merchant_id: string;

  @Column({
    type: 'enum',
    enum: FoodTag,
    default: FoodTag.FOOD,
  })
  @ApiProperty({
    example: 'food',
    description: 'The tag categorizing this food item',
    enum: FoodTag,
  })
  tag: FoodTag;

  @Column({ type: 'varchar', length: 100 })
  @ApiProperty({
    example: 'Pho Bo',
    description: 'The name of the food item',
  })
  name: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Traditional Vietnamese beef noodle soup',
    description: 'The description of the food item',
  })
  description?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @ApiProperty({
    example: 85000,
    description: 'The price of the food item in VND',
  })
  price: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @ApiProperty({
    example: 'https://example.com/images/pho-bo.jpg',
    description:
      'The image URL of the food item (deprecated, use images field)',
  })
  image_url?: string;

  @ApiPropertyOptional({
    description: 'Array of uploaded images with different sizes',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @Column({ type: 'jsonb', nullable: true })
  images: UploadedImage[] | null;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the food item is available for ordering',
  })
  is_available: boolean;

  @Column({ type: 'integer', default: 15 })
  @ApiProperty({
    example: 15,
    description: 'Estimated preparation time in minutes',
  })
  preparation_time_minutes: number;

  @Column({ type: 'integer', default: 0 })
  @ApiProperty({
    example: 1,
    description: 'Display order for controlling item order in menu',
  })
  display_order: number;

  @Column({ default: false })
  @ApiProperty({
    example: false,
    description: 'Whether the food item is highlighted in the menu',
  })
  is_highlighted: boolean;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the food item is active (not soft deleted)',
  })
  is_active: boolean;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food item was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food item was last updated',
  })
  updated_at: Date;

  @ManyToOne(() => Merchant, (merchant) => merchant.food_items)
  @JoinColumn({ name: 'merchant_id' })
  merchant: Merchant;

  @OneToMany('OrderItem', 'food_item')
  order_items: any[];
}
