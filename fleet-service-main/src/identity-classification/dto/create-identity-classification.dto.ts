import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  Length,
  IsBoolean,
} from 'class-validator';
import {
  IdentityClassificationType,
  IdentityClassificationStatus,
  IdentityMethodType,
} from '../entities/identity-classification.entity';

export class CreateIdentityClassificationDto {
  @ApiProperty({
    description:
      'Classification name (1-100 characters). Must be descriptive and unique within the group.',
    example: 'Senior Driver - Card Access',
    minLength: 1,
    maxLength: 100,
    type: 'string',
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  classification_name: string;

  @ApiProperty({
    description:
      'Unique classification code (1-50 characters). Use format: [GROUP][TYPE][NUMBER] (e.g., DRV001, MAINT002)',
    example: 'DRV001',
    minLength: 1,
    maxLength: 50,
    type: 'string',
    pattern: '^[A-Z0-9]+$',
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  classification_code: string;

  @ApiProperty({
    description:
      'UUID of the identity group this classification belongs to. Use GET /v1/identity-groups to see available groups.',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  @IsString()
  @IsNotEmpty()
  identity_group_id: string;

  @ApiProperty({
    description:
      'Type of identity classification. Determines access level and permissions.',
    enum: IdentityClassificationType,
    enumName: 'IdentityClassificationType',
    example: IdentityClassificationType.EMPLOYEE,
    examples: {
      employee: {
        value: 'employee',
        description: 'Full-time or part-time employees',
      },
      visitor: {
        value: 'visitor',
        description: 'External visitors and guests',
      },
      contractor: {
        value: 'contractor',
        description: 'External contractors and vendors',
      },
      maintenance: {
        value: 'maintenance',
        description: 'Maintenance and technical staff',
      },
    },
  })
  @IsEnum(IdentityClassificationType)
  type: IdentityClassificationType;

  @ApiPropertyOptional({
    description:
      'Status of the identity classification. Defaults to "not_used" if not specified.',
    enum: IdentityClassificationStatus,
    enumName: 'IdentityClassificationStatus',
    example: IdentityClassificationStatus.NOT_USED,
    default: IdentityClassificationStatus.NOT_USED,
    examples: {
      active: {
        value: 'active',
        description: 'Classification is active and can be used',
      },
      inactive: {
        value: 'inactive',
        description: 'Classification is temporarily disabled',
      },
      not_used: {
        value: 'not_used',
        description: 'Classification created but not yet in use',
      },
      suspended: {
        value: 'suspended',
        description: 'Classification is suspended due to security reasons',
      },
    },
  })
  @IsOptional()
  @IsEnum(IdentityClassificationStatus)
  status?: IdentityClassificationStatus;

  @ApiProperty({
    description:
      'Identity method type for this classification. Each classification supports only one method.',
    enum: IdentityMethodType,
    enumName: 'IdentityMethodType',
    example: IdentityMethodType.CARD,
    examples: {
      card: {
        value: 'card',
        description: 'Physical card/badge access - most common for employees',
      },
      qr_code: {
        value: 'qr_code',
        description: 'QR code scanning - good for temporary access',
      },
      fingerprint: {
        value: 'fingerprint',
        description: 'Biometric fingerprint - high security areas',
      },
      face_recognition: {
        value: 'face_recognition',
        description: 'Facial recognition - premium/VIP access',
      },
    },
  })
  @IsEnum(IdentityMethodType)
  identity_method: IdentityMethodType;

  @ApiPropertyOptional({
    description:
      'Additional description or notes about this classification (optional)',
    example: 'Senior level bus driver with card access for main building',
    type: 'string',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description:
      'Whether the classification is active. Defaults to true if not specified.',
    example: true,
    default: true,
    type: 'boolean',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
