import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('food_court_tables')
export class FoodCourtTable {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the table',
  })
  id: string;

  @Column({ type: 'varchar', length: 50 })
  @ApiProperty({
    example: 'T-001',
    description: 'The table number displayed to customers',
  })
  table_number: string;

  @Column({ unique: true, type: 'varchar', length: 255 })
  @ApiProperty({
    example: 'QR-T001-XYZ123',
    description: 'The unique QR code identifier for the table',
  })
  qr_code: string;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the table is active for ordering',
  })
  is_active: boolean;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the table was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the table was last updated',
  })
  updated_at: Date;

  @OneToMany('FoodOrder', 'food_court_table')
  food_orders: any[];
}
