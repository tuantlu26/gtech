import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UploadedImage } from '../../shared/services/file.service';

@Entity('merchants')
export class Merchant {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant',
  })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  @ApiProperty({
    example: 'Delicious Food Co.',
    description: 'The name of the merchant',
  })
  name: string;

  @Column({ type: 'text', nullable: true })
  @ApiProperty({
    example: 'Authentic Vietnamese cuisine with fresh ingredients',
    description: 'The description of the merchant',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Cover image for the merchant with different sizes',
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
  })
  @Column({ type: 'jsonb', nullable: true })
  cover_image: UploadedImage | null;

  @ApiPropertyOptional({
    description: 'Logo image for the merchant with different sizes',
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
  })
  @Column({ type: 'jsonb', nullable: true })
  logo_image: UploadedImage | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  @ApiProperty({
    example: '+84901234567',
    description: 'The contact phone number of the merchant',
  })
  contact_phone?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @ApiProperty({
    example: 'merchant@example.com',
    description: 'The contact email of the merchant',
  })
  contact_email?: string;

  @Column({ type: 'time', nullable: true })
  @ApiProperty({
    example: '08:00:00',
    description: 'Operating hours start time',
  })
  operating_hours_start?: string;

  @Column({ type: 'time', nullable: true })
  @ApiProperty({
    example: '22:00:00',
    description: 'Operating hours end time',
  })
  operating_hours_end?: string;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the merchant is active',
  })
  is_active: boolean;

  @Column({ type: 'integer', default: 0 })
  @ApiProperty({
    example: 1,
    description: 'Display order for controlling merchant order in menu display',
  })
  display_order: number;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the merchant was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the merchant was last updated',
  })
  updated_at: Date;

  @OneToMany('FoodItem', 'merchant')
  food_items: any[];

  @OneToMany('MerchantOrder', 'merchant')
  merchant_orders: any[];
}
