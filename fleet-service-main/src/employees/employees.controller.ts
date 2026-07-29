import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  Put,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  ChangePasswordDto,
  AdminResetPasswordDto,
} from './dto/change-password.dto';
import { EmployeeQueryDto } from './dto/employee-query.dto';
import {
  EmployeeResponseDto,
  PaginatedEmployeeResponseDto,
} from './dto/employee-response.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import {
  EmployeeRole,
  BusStationEmployee,
} from './entities/bus-station-employee.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

/**
 * Controller for bus station employee management operations
 */
@ApiTags('employees')
@Auth()
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  /**
   * Creates a new bus station employee
   */
  @Post()
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Create a new bus station employee' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Employee created successfully',
    type: EmployeeResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Employee ID or email already exists',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async createEmployee(
    @Body() createEmployeeDto: CreateEmployeeDto,
  ): Promise<EmployeeResponseDto> {
    return this.employeesService.createEmployee(createEmployeeDto);
  }

  /**
   * Retrieves all employees with optional filtering and pagination
   */
  @Get()
  @ApiOperation({ summary: 'Get all bus station employees' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employees retrieved successfully',
    type: PaginatedEmployeeResponseDto,
  })
  async findAllEmployees(
    @Query() queryDto: EmployeeQueryDto,
  ): Promise<PaginatedEmployeeResponseDto> {
    return this.employeesService.findAllEmployees(queryDto);
  }

  /**
   * Updates current employee's profile
   */
  @Put('profile')
  @ApiOperation({ summary: 'Update current employee profile' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Profile updated successfully',
    type: EmployeeResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email already exists',
  })
  async updateProfile(
    @CurrentUser() currentUser: Partial<BusStationEmployee>,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<EmployeeResponseDto> {
    if (!currentUser?.id) {
      throw new BadRequestException('User ID not found in token');
    }
    return this.employeesService.updateProfile(
      currentUser.id,
      updateProfileDto,
    );
  }

  /**
   * Changes current employee password
   */
  @Put('change-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Change current employee password' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Password changed successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Current password is incorrect',
  })
  async changeMyPassword(
    @CurrentUser() currentUser: Partial<BusStationEmployee>,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    if (!currentUser?.id) {
      throw new BadRequestException('User ID not found in token');
    }
    return this.employeesService.changePassword(
      currentUser.id,
      changePasswordDto,
    );
  }

  /**
   * Retrieves a specific employee by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get bus station employee by ID' })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiQuery({
    name: 'include_department',
    required: false,
    description: 'Include department information in response',
    type: Boolean,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee retrieved successfully',
    type: EmployeeResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  async findEmployeeById(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('include_department') includeDepartment?: boolean,
  ): Promise<EmployeeResponseDto> {
    return this.employeesService.findEmployeeById(id, includeDepartment);
  }

  /**
   * Updates an existing employee
   */
  @Put(':id')
  @ApiOperation({ summary: 'Update bus station employee' })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee updated successfully',
    type: EmployeeResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email already exists',
  })
  async updateEmployee(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ): Promise<EmployeeResponseDto> {
    return this.employeesService.updateEmployee(id, updateEmployeeDto);
  }

  /**
   * Admin/Manager password reset (no current password required)
   */
  @Put(':id/change-password')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Admin/Manager password reset',
    description:
      'Reset employee password without requiring current password. Only accessible by admin/manager.',
  })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Password reset successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions - Admin/Manager role required',
  })
  async changePassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() adminResetPasswordDto: AdminResetPasswordDto,
  ): Promise<void> {
    return this.employeesService.adminResetPassword(id, adminResetPasswordDto);
  }

  /**
   * Deactivates an employee
   */
  @Put(':id/deactivate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Deactivate bus station employee' })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Employee deactivated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  async deactivateEmployee(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.employeesService.deactivateEmployee(id);
  }

  /**
   * Activates an employee
   */
  @Put(':id/activate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Activate bus station employee' })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Employee activated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  async activateEmployee(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.employeesService.activateEmployee(id);
  }

  /**
   * Hard deletes an employee
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete bus station employee permanently' })
  @ApiParam({
    name: 'id',
    description: 'Employee UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Employee deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found',
  })
  async deleteEmployee(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.employeesService.deleteEmployee(id);
  }

  /**
   * Health check endpoint for testing
   */
  @Get('admin/test')
  @Public()
  @ApiOperation({ summary: 'Employee module health check' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee module is working',
  })
  async healthCheck(): Promise<{ message: string; timestamp: string }> {
    return {
      message: 'Employee management module is working correctly',
      timestamp: new Date().toISOString(),
    };
  }
}
