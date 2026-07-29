import {
  IsString,
  IsEmail,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsUUID,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeRole } from '../entities/bus-station-employee.entity';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class CreateEmployeeDto {
  @ApiProperty({
    example: 'EMP001',
    description: 'Unique employee identifier',
    maxLength: 20,
  })
  @IsString()
  @MaxLength(20)
  employeeId: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the employee',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  fullName: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Email address of the employee',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'Phone number of the employee',
  })
  @IsValidPhoneNumber()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Password for the employee account',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
  })
  password: string;

  @ApiProperty({
    example: EmployeeRole.OPERATOR,
    description: 'Role of the employee',
    enum: EmployeeRole,
    enumName: 'EmployeeRole',
  })
  @IsEnum(EmployeeRole)
  role: EmployeeRole;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the employee is active',
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Department ID to assign the employee to',
  })
  @IsUUID()
  @IsOptional()
  department_id?: string;
}
