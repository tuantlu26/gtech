import {
  IsString,
  IsOptional,
  IsUUID,
  IsNumber,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDeviceDepartmentDto {
  @ApiProperty({
    description:
      'Department name (1-100 characters, no special chars /\\."?*<>|)',
    example: 'IT Operations',
  })
  @IsString()
  @Length(1, 100)
  @Matches(/^[^/\\."?*<>|]*$/, {
    message: 'Department name cannot contain special characters: /\\."?*<>|',
  })
  department_name: string;

  @ApiPropertyOptional({
    description: 'Department description',
    example: 'Responsible for IT infrastructure and device management',
  })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Parent department ID for hierarchy',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  parent_department_id?: string;

  @ApiPropertyOptional({
    description: 'Sequence index for ordering departments',
    example: 1,
    default: 0,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  sequence_index?: number;
}
