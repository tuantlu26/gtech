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

export class CreateDeviceAreaDto {
  @ApiProperty({
    description: 'Area name (1-64 characters, no special chars /\\."?*<>|)',
    example: 'Driver Section',
  })
  @IsString()
  @Length(1, 64)
  @Matches(/^[^/\\."?*<>|]*$/, {
    message: 'Area name cannot contain special characters: /\\."?*<>|',
  })
  area_name: string;

  @ApiPropertyOptional({
    description: 'Area description',
    example: 'Camera area covering the driver seat',
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Parent area ID for hierarchy',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  parent_area_id?: string;

  @ApiPropertyOptional({
    description: 'Sequence index for ordering areas',
    example: 1,
    default: 0,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  sequence_index?: number;
}
