import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Fleet } from './fleet.entity';

@Entity('fleet_bank_transfers')
export class FleetBankTransfer {
  @ApiProperty({
    description: 'The unique identifier of the bank transfer information',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Bank name for bank transfer',
    example: 'Vietcombank',
  })
  @Column()
  bank_name: string;

  @ApiProperty({
    description: 'Account name for bank transfer',
    example: 'Express Fleet Company Ltd.',
  })
  @Column()
  account_name: string;

  @ApiProperty({
    description: 'Account number for bank transfer',
    example: '1234567890123456',
  })
  @Column()
  account_number: string;

  @ApiPropertyOptional({
    description: 'Additional notes or description for this bank account',
    example: 'Primary business account',
  })
  @Column({ nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'The fleet this bank transfer information belongs to',
  })
  @Column()
  fleet_id: string;

  @ManyToOne(() => Fleet, (fleet) => fleet.bank_transfers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'fleet_id' })
  fleet: Fleet;

  @ApiProperty({
    description: 'The date when the bank transfer information was created',
    example: '2024-03-20T10:00:00Z',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'The date when the bank transfer information was last updated',
    example: '2024-03-20T10:00:00Z',
  })
  @UpdateDateColumn()
  updated_at: Date;
}
