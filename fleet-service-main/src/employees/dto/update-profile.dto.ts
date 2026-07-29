import { IsString, IsEmail, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'John Doe',
    description: 'Full name of the employee',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  fullName?: string;

  @ApiPropertyOptional({
    example: 'john.doe@example.com',
    description: 'Email address of the employee',
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'Phone number of the employee',
  })
  @IsValidPhoneNumber()
  @IsOptional()
  phoneNumber?: string;
}
