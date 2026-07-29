import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IdentityClassification } from './identity-classification.entity';

export enum IdentityGroupType {
  MONTHLY = 'monthly',
  DAILY = 'daily',
  VIP = 'vip',
}

export enum VehicleType {
  CAR = 'car',
  MOTORCYCLE = 'motorcycle',
  BICYCLE = 'bicycle',
}

export enum PlateComparisonLevel {
  APPROXIMATE = 'approximate',
  EXACT = 'exact',
  NOT_QUITE_RIGHT = 'not_quite_right',
}

export enum ComparisonMethod {
  ENTRY_PLATE_ONLY = 'entry_plate_only',
  VEHICLE_PLATE_ONLY = 'vehicle_plate_only',
  COMPARE_ALL = 'compare_all',
}

export enum AutoRecognitionTiming {
  WHEN_ENTERING = 'when_entering',
  WHEN_EXITING = 'when_exiting',
}

@Entity('identity_groups')
@Index(['group_name'], { unique: true })
@Index(['code'], { unique: true })
export class IdentityGroup {
  @ApiProperty({
    description: 'Unique identifier of the identity group',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Group code (unique identifier)',
    example: 'VIP001',
  })
  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
  })
  code: string;

  @ApiProperty({
    description: 'Group name (1-100 characters)',
    example: 'Drivers',
  })
  @Column({
    name: 'group_name',
    type: 'varchar',
    length: 100,
    unique: true,
  })
  group_name: string;

  @ApiPropertyOptional({
    description: 'Group description',
    example: 'All driver-related identity classifications',
  })
  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;

  @ApiProperty({
    description: 'Group type',
    enum: IdentityGroupType,
    example: IdentityGroupType.MONTHLY,
  })
  @Column({
    type: 'enum',
    enum: IdentityGroupType,
  })
  type: IdentityGroupType;

  @ApiProperty({
    description: 'Vehicle type',
    enum: VehicleType,
    example: VehicleType.CAR,
  })
  @Column({
    name: 'vehicle_type',
    type: 'enum',
    enum: VehicleType,
  })
  vehicle_type: VehicleType;

  @ApiProperty({
    description: 'License plate comparison accuracy level',
    enum: PlateComparisonLevel,
    example: PlateComparisonLevel.EXACT,
  })
  @Column({
    name: 'plate_comparison_level',
    type: 'enum',
    enum: PlateComparisonLevel,
  })
  plate_comparison_level: PlateComparisonLevel;

  @ApiProperty({
    description: 'Comparison method for license plates',
    enum: ComparisonMethod,
    example: ComparisonMethod.COMPARE_ALL,
  })
  @Column({
    name: 'comparison_method',
    type: 'enum',
    enum: ComparisonMethod,
  })
  comparison_method: ComparisonMethod;

  @ApiProperty({
    description: 'Auto recognition timing settings (multiple choices allowed)',
    enum: AutoRecognitionTiming,
    isArray: true,
    example: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
  })
  @Column({
    name: 'auto_recognition_timing',
    type: 'simple-array',
    nullable: true,
  })
  auto_recognition_timing: AutoRecognitionTiming[];

  @ApiProperty({
    description: 'Whether the group is active',
    default: true,
  })
  @Column({
    name: 'is_active',
    default: true,
  })
  is_active: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @OneToMany(
    () => IdentityClassification,
    (classification) => classification.identity_group,
  )
  classifications: IdentityClassification[];
}
