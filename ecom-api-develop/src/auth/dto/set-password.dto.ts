import { IsString, MinLength, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SetPasswordDto {
  @ApiProperty({
    example: 'MySecurePassword123!',
    description: 'The password to set (minimum 8 characters)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({
    example: 'Nguyen Van A',
    description: 'The full name of the user',
  })
  @IsString()
  @IsOptional()
  full_name?: string;

  @ApiPropertyOptional({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  @IsEmail()
  @IsOptional()
  email?: string;
}
