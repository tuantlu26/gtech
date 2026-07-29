import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEmail,
  IsBoolean,
  MinLength,
  IsObject,
} from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    example: 'Nguyen Van A Updated',
    description: 'Updated full name of the user',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    example: 'updated@example.com',
    description: 'Updated email address of the user',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    example: 'newPassword123',
    description: 'New password for the user',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({
    example: true,
    description: 'Whether the user account should be active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiProperty({
    description: 'User metadata - can store any unstructured data',
    example: {
      preferences: {
        language: 'vi',
        theme: 'dark',
      },
      customFields: {
        companyName: 'ABC Corp',
        referralCode: 'REF123',
      },
    },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
