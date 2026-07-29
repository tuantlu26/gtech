import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  Length,
} from 'class-validator';

export class CreateFoodCourtTableDto {
  @ApiProperty({
    example: 'T-001',
    description: 'The table number displayed to customers',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  table_number: string;

  @ApiProperty({
    example: 'QR-T001-XYZ123',
    description: 'The unique QR code identifier for the table',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  qr_code: string;

  @ApiProperty({
    example: true,
    description: 'Whether the table is active for ordering',
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean = true;
}
