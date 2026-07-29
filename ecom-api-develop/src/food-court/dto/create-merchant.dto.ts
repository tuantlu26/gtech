import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  MaxLength,
  Matches,
  IsBoolean,
  IsInt,
  Min,
} from 'class-validator';

export class CreateMerchantDto {
  @ApiProperty({
    example: 'Delicious Food Co.',
    description: 'The name of the merchant',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    example: 'Authentic Vietnamese cuisine with fresh ingredients',
    description: 'The description of the merchant',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    example: '+84901234567',
    description: 'The contact phone number of the merchant',
    maxLength: 20,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  contact_phone?: string;

  @ApiPropertyOptional({
    example: 'merchant@example.com',
    description: 'The contact email of the merchant',
    maxLength: 100,
  })
  @IsEmail()
  @IsOptional()
  @MaxLength(100)
  contact_email?: string;

  @ApiPropertyOptional({
    example: '08:00:00',
    description: 'Operating hours start time (HH:mm:ss format)',
  })
  @IsString()
  @IsOptional()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'Operating hours start must be in HH:mm:ss format',
  })
  operating_hours_start?: string;

  @ApiPropertyOptional({
    example: '22:00:00',
    description: 'Operating hours end time (HH:mm:ss format)',
  })
  @IsString()
  @IsOptional()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'Operating hours end must be in HH:mm:ss format',
  })
  operating_hours_end?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the merchant is active',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean = true;

  @ApiPropertyOptional({
    example: 1,
    description: 'Display order for controlling merchant order in menu display',
    default: 0,
  })
  @IsInt()
  @IsOptional()
  @Min(0)
  display_order?: number = 0;
}
