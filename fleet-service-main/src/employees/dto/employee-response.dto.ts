import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeRole } from '../entities/bus-station-employee.entity';

export class DepartmentInfoDto {
  @ApiProperty({
    example: 'uuid-123-456',
    description: 'Department ID',
  })
  id: string;

  @ApiProperty({
    example: 'IT Operations',
    description: 'Department name',
  })
  department_name: string;

  @ApiPropertyOptional({
    example: 'Responsible for IT infrastructure',
    description: 'Department description',
  })
  description?: string;
}

export class EmployeeResponseDto {
  @ApiProperty({
    example: 'uuid-123-456',
    description: 'Unique identifier of the employee',
  })
  id: string;

  @ApiProperty({
    example: 'EMP001',
    description: 'Employee ID',
  })
  employeeId: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the employee',
  })
  fullName: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Email address of the employee',
  })
  email: string;

  @ApiPropertyOptional({
    example: '+1234567890',
    description: 'Phone number of the employee',
  })
  phoneNumber?: string;

  @ApiProperty({
    example: EmployeeRole.OPERATOR,
    description: 'Role of the employee',
    enum: EmployeeRole,
  })
  role: EmployeeRole;

  @ApiProperty({
    example: true,
    description: 'Whether the employee is active',
  })
  isActive: boolean;

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'Date when the employee was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'Date when the employee was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: 'uuid-123-456',
    description: 'Department ID the employee is assigned to',
  })
  department_id?: string;

  @ApiPropertyOptional({
    type: DepartmentInfoDto,
    description: 'Department information (included when requested)',
  })
  department?: DepartmentInfoDto;
}

export class PaginatedEmployeeResponseDto {
  @ApiProperty({
    type: [EmployeeResponseDto],
    description: 'Array of employees',
  })
  data: EmployeeResponseDto[];

  @ApiProperty({
    example: 1,
    description: 'Current page number',
  })
  page: number;

  @ApiProperty({
    example: 10,
    description: 'Number of items per page',
  })
  limit: number;

  @ApiProperty({
    example: 100,
    description: 'Total number of employees',
  })
  total: number;

  @ApiProperty({
    example: 10,
    description: 'Total number of pages',
  })
  totalPages: number;
}
