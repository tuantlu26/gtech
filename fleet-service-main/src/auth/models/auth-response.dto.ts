import { ApiProperty } from '@nestjs/swagger';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';

/**
 * User information returned in authentication response
 */
export class UserResponseDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'User email address',
    example: 'admin@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
  })
  fullName: string;

  @ApiProperty({
    description: 'Employee role in the system',
    enum: EmployeeRole,
    example: EmployeeRole.ADMIN,
  })
  role: EmployeeRole;

  @ApiProperty({
    description: 'Employee identifier',
    example: 'EMP001',
  })
  employeeId: string;
}

/**
 * Response data for successful authentication
 */
export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token for API authentication',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Authenticated user information',
    type: UserResponseDto,
  })
  user: UserResponseDto;
}
