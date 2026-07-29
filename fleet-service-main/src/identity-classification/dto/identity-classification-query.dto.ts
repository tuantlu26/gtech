import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';
import {
  IdentityClassificationType,
  IdentityClassificationStatus,
} from '../entities/identity-classification.entity';

export class IdentityClassificationQueryDto {
  @ApiPropertyOptional({
    description:
      'Filter by classification name (partial match, case-insensitive)',
    example: 'Driver',
    type: 'string',
  })
  @IsOptional()
  @IsString()
  classification_name?: string;

  @ApiPropertyOptional({
    description:
      'Filter by classification code (partial match, case-insensitive)',
    example: 'DRV',
    type: 'string',
  })
  @IsOptional()
  @IsString()
  classification_code?: string;

  @ApiPropertyOptional({
    description:
      'Filter by identity group ID (exact match). Use GET /v1/identity-groups to see available groups.',
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: 'string',
    format: 'uuid',
  })
  @IsOptional()
  @IsString()
  identity_group_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by type',
    enum: IdentityClassificationType,
  })
  @IsOptional()
  @IsEnum(IdentityClassificationType)
  type?: IdentityClassificationType;

  @ApiPropertyOptional({
    description: 'Filter by status',
    enum: IdentityClassificationStatus,
  })
  @IsOptional()
  @IsEnum(IdentityClassificationStatus)
  status?: IdentityClassificationStatus;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Search term for name or code',
    example: 'driver',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
