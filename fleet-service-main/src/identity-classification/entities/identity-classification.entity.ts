import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IdentityGroup } from './identity-group.entity';

export enum IdentityClassificationType {
  EMPLOYEE = 'employee',
  VISITOR = 'visitor',
  CONTRACTOR = 'contractor',
  MAINTENANCE = 'maintenance',
}

export enum IdentityMethodType {
  CARD = 'card',
  QR_CODE = 'qr_code',
  FINGERPRINT = 'fingerprint',
  FACE_RECOGNITION = 'face_recognition',
}

export enum IdentityClassificationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  NOT_USED = 'not_used',
  SUSPENDED = 'suspended',
}

@Entity('identity_classifications')
@Index(['classification_code'], { unique: true })
@Index(['classification_name'])
@Index(['identity_group_id'])
@Index(['status'])
export class IdentityClassification {
  @ApiProperty({
    description: 'Unique identifier of the identity classification',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Classification name (1-100 characters)',
    example: 'Senior Driver',
  })
  @Column({
    name: 'classification_name',
    type: 'varchar',
    length: 100,
  })
  classification_name: string;

  @ApiProperty({
    description: 'Unique classification code',
    example: 'DRV001',
  })
  @Column({
    name: 'classification_code',
    type: 'varchar',
    length: 50,
    unique: true,
  })
  classification_code: string;

  @ApiProperty({
    description: 'Identity group ID that this classification belongs to',
  })
  @Column({
    name: 'identity_group_id',
  })
  identity_group_id: string;

  @ApiProperty({
    description: 'Type of identity classification',
    enum: IdentityClassificationType,
    example: IdentityClassificationType.EMPLOYEE,
  })
  @Column({
    type: 'enum',
    enum: IdentityClassificationType,
    default: IdentityClassificationType.EMPLOYEE,
  })
  type: IdentityClassificationType;

  @ApiProperty({
    description: 'Status of the identity classification',
    enum: IdentityClassificationStatus,
    example: IdentityClassificationStatus.ACTIVE,
  })
  @Column({
    type: 'enum',
    enum: IdentityClassificationStatus,
    default: IdentityClassificationStatus.NOT_USED,
  })
  status: IdentityClassificationStatus;

  @ApiProperty({
    description: 'Identity method type for this classification',
    example: 'card',
    enum: IdentityMethodType,
  })
  @Column({
    name: 'identity_method',
    type: 'enum',
    enum: IdentityMethodType,
    default: IdentityMethodType.CARD,
  })
  identity_method: IdentityMethodType;

  @ApiPropertyOptional({
    description: 'Additional description or notes',
  })
  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;

  @ApiProperty({
    description: 'Whether the classification is active',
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
  @ApiProperty({
    description: 'Identity group that this classification belongs to',
    type: () => IdentityGroup,
  })
  @ManyToOne(() => IdentityGroup, (group) => group.classifications)
  @JoinColumn({ name: 'identity_group_id' })
  identity_group: IdentityGroup;
}
