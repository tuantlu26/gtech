import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum LaneType {
  ENTRY = 'entry',
  EXIT = 'exit',
  KIOSK_ENTRY = 'kiosk_entry',
  KIOSK_EXIT = 'kiosk_exit',
}

export enum BlackLicensePlateRule {
  ALLOW = 'allow',
  NOT_ALLOW = 'not_allow',
}

export enum AutoOpenBarrierRule {
  WHEN_VALID = 'when_valid',
  NEVER = 'never',
  ALWAYS = 'always',
  WHEN_REGISTERED_VALID = 'when_registered_valid',
}

@Entity('lanes')
export class Lane {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the lane',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    example: 'Lane 1',
    description: 'The name of the lane',
  })
  @Column()
  name: string;

  @ApiProperty({
    example: 'L001',
    description: 'The unique code identifier of the lane',
  })
  @Index({ unique: true })
  @Column()
  code: string;

  @ApiProperty({
    example: 'Computer-01',
    description: 'The computer/machine assigned to this lane',
  })
  @Column({ name: 'computer_machine' })
  computerMachine: string;

  @ApiProperty({
    example: LaneType.ENTRY,
    description: 'The type of the lane',
    enum: LaneType,
    enumName: 'LaneType',
  })
  @Column({
    type: 'enum',
    enum: LaneType,
  })
  type: LaneType;

  @ApiPropertyOptional({
    example: BlackLicensePlateRule.ALLOW,
    description: 'Rule for processing black license plates',
    enum: BlackLicensePlateRule,
    enumName: 'BlackLicensePlateRule',
  })
  @Column({
    type: 'enum',
    enum: BlackLicensePlateRule,
    name: 'black_license_plate_rule',
    nullable: true,
  })
  blackLicensePlateRule: BlackLicensePlateRule | null;

  @ApiPropertyOptional({
    example: AutoOpenBarrierRule.WHEN_VALID,
    description: 'Rule for automatically opening the barrier',
    enum: AutoOpenBarrierRule,
    enumName: 'AutoOpenBarrierRule',
  })
  @Column({
    type: 'enum',
    enum: AutoOpenBarrierRule,
    name: 'auto_open_barrier_rule',
    nullable: true,
  })
  autoOpenBarrierRule: AutoOpenBarrierRule | null;

  @ApiPropertyOptional({
    example: 'Island-01',
    description: 'The island lane identifier',
  })
  @Column({ name: 'island_lane', nullable: true })
  islandLane: string | null;

  @ApiProperty({
    example: true,
    description: 'Whether to use loop detection',
    default: false,
  })
  @Column({ name: 'use_loop', default: false })
  useLoop: boolean;

  @ApiProperty({
    example: true,
    description: 'Whether to display LED board',
    default: false,
  })
  @Column({ name: 'display_led_board', default: false })
  displayLedBoard: boolean;

  @ApiPropertyOptional({
    example: 5,
    description: 'Minimum time in seconds between entry/exit',
  })
  @Column({ name: 'minimum_time_between_access', nullable: true })
  minimumTimeBetweenAccess: number | null;

  @ApiProperty({
    example: true,
    description: 'Whether the lane is active',
    default: true,
  })
  @Column({ default: true, name: 'is_active' })
  isActive: boolean;

  @ApiProperty({
    example: '2024-03-20T10:00:00Z',
    description: 'The date when the lane was created',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    example: '2024-03-20T10:00:00Z',
    description: 'The date when the lane was last updated',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
