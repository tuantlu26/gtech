import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AdminRole } from '../entities/admin.entity';

export class CreateAdminDto {
  @ApiProperty({
    example: 'admin@example.com',
    description: 'The email address of the admin',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'AdminSecurePassword123!',
    description: 'The password for the admin account',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'The full name of the admin',
  })
  @IsString()
  @IsNotEmpty()
  full_name: string;

  @ApiProperty({
    example: AdminRole.ADMIN,
    description: 'The role of the admin',
    enum: AdminRole,
    required: false,
  })
  @IsEnum(AdminRole)
  @IsOptional()
  role?: AdminRole;
}
