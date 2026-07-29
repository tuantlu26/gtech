import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEmail,
  IsBoolean,
  MinLength,
  IsEnum,
} from 'class-validator';
import { AdminRole } from '../entities/admin.entity';

export class UpdateAdminDto {
  @ApiProperty({
    example: 'John Doe Updated',
    description: 'Updated full name of the admin',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    example: 'updated-admin@example.com',
    description: 'Updated email address of the admin',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    example: 'newPassword123',
    description: 'New password for the admin',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({
    example: AdminRole.ADMIN,
    description: 'Role of the admin',
    enum: AdminRole,
    required: false,
  })
  @IsOptional()
  @IsEnum(AdminRole)
  role?: AdminRole;

  @ApiProperty({
    example: true,
    description: 'Whether the admin account should be active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
