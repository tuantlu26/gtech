import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { BusStationEmployee } from './entities/bus-station-employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import {
  ChangePasswordDto,
  AdminResetPasswordDto,
} from './dto/change-password.dto';
import { EmployeeQueryDto } from './dto/employee-query.dto';
import {
  EmployeeResponseDto,
  PaginatedEmployeeResponseDto,
} from './dto/employee-response.dto';

/**
 * Service responsible for bus station employee management operations
 */
@Injectable()
export class EmployeesService {
  private readonly saltRounds = 10;

  constructor(
    @InjectRepository(BusStationEmployee)
    private employeeRepository: Repository<BusStationEmployee>,
  ) {}

  /**
   * Creates a new bus station employee
   */
  async createEmployee(
    createEmployeeDto: CreateEmployeeDto,
  ): Promise<EmployeeResponseDto> {
    await this.validateUniqueFields(
      createEmployeeDto.employeeId,
      createEmployeeDto.email,
    );

    const passwordHash = await bcrypt.hash(
      createEmployeeDto.password,
      this.saltRounds,
    );

    const employee = this.employeeRepository.create({
      ...createEmployeeDto,
      passwordHash,
      isActive: createEmployeeDto.isActive ?? true,
    });

    const savedEmployee = await this.employeeRepository.save(employee);
    return this.mapToResponseDto(savedEmployee);
  }

  /**
   * Retrieves all employees with optional filtering and pagination
   */
  async findAllEmployees(
    queryDto: EmployeeQueryDto,
  ): Promise<PaginatedEmployeeResponseDto> {
    const {
      page,
      limit,
      search,
      role,
      isActive,
      sortBy,
      sortOrder,
      department_id,
      include_department,
    } = queryDto;

    const where: FindOptionsWhere<BusStationEmployee> = {};

    if (search) {
      where.fullName = Like(`%${search}%`);
    }

    if (role) {
      where.role = role;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (department_id) {
      where.department_id = department_id;
    }

    const relations = include_department ? ['department'] : [];

    const [employees, total] = await this.employeeRepository.findAndCount({
      where,
      relations,
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sortBy]: sortOrder,
      },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: employees.map((employee) => this.mapToResponseDto(employee)),
      page,
      limit,
      total,
      totalPages,
    };
  }

  /**
   * Retrieves a specific employee by ID
   */
  async findEmployeeById(
    id: string,
    includeDepartment = false,
  ): Promise<EmployeeResponseDto> {
    const relations = includeDepartment ? ['department'] : [];

    const employee = await this.employeeRepository.findOne({
      where: { id },
      relations,
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return this.mapToResponseDto(employee);
  }

  /**
   * Updates an existing employee
   */
  async updateEmployee(
    id: string,
    updateEmployeeDto: UpdateEmployeeDto,
  ): Promise<EmployeeResponseDto> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    if (updateEmployeeDto.email && updateEmployeeDto.email !== employee.email) {
      await this.validateUniqueEmail(updateEmployeeDto.email);
    }

    Object.assign(employee, updateEmployeeDto);
    const updatedEmployee = await this.employeeRepository.save(employee);

    return this.mapToResponseDto(updatedEmployee);
  }

  /**
   * Updates employee profile (for current user)
   */
  async updateProfile(
    id: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<EmployeeResponseDto> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    if (updateProfileDto.email && updateProfileDto.email !== employee.email) {
      await this.validateUniqueEmail(updateProfileDto.email);
    }

    Object.assign(employee, updateProfileDto);
    const updatedEmployee = await this.employeeRepository.save(employee);

    return this.mapToResponseDto(updatedEmployee);
  }

  /**
   * Changes employee password
   */
  async changePassword(
    id: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      employee.passwordHash,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const newPasswordHash = await bcrypt.hash(
      changePasswordDto.newPassword,
      this.saltRounds,
    );

    employee.passwordHash = newPasswordHash;
    await this.employeeRepository.save(employee);
  }

  /**
   * Admin/Manager password reset (no current password required)
   */
  async adminResetPassword(
    id: string,
    adminResetPasswordDto: AdminResetPasswordDto,
  ): Promise<void> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    const newPasswordHash = await bcrypt.hash(
      adminResetPasswordDto.newPassword,
      this.saltRounds,
    );

    employee.passwordHash = newPasswordHash;
    await this.employeeRepository.save(employee);
  }

  /**
   * Soft deletes an employee by setting isActive to false
   */
  async deactivateEmployee(id: string): Promise<void> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    employee.isActive = false;
    await this.employeeRepository.save(employee);
  }

  /**
   * Activates an employee by setting isActive to true
   */
  async activateEmployee(id: string): Promise<void> {
    const employee = await this.employeeRepository.findOne({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    employee.isActive = true;
    await this.employeeRepository.save(employee);
  }

  /**
   * Hard deletes an employee (use with caution)
   */
  async deleteEmployee(id: string): Promise<void> {
    const result = await this.employeeRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
  }

  /**
   * Validates that employeeId and email are unique
   */
  private async validateUniqueFields(
    employeeId: string,
    email: string,
  ): Promise<void> {
    const existingEmployee = await this.employeeRepository.findOne({
      where: [{ employeeId }, { email }],
    });

    if (existingEmployee) {
      if (existingEmployee.employeeId === employeeId) {
        throw new ConflictException('Employee ID already exists');
      }
      if (existingEmployee.email === email) {
        throw new ConflictException('Email already exists');
      }
    }
  }

  /**
   * Validates that email is unique
   */
  private async validateUniqueEmail(email: string): Promise<void> {
    const existingEmployee = await this.employeeRepository.findOne({
      where: { email },
    });

    if (existingEmployee) {
      throw new ConflictException('Email already exists');
    }
  }

  /**
   * Maps employee entity to response DTO
   */
  private mapToResponseDto(employee: BusStationEmployee): EmployeeResponseDto {
    const responseDto: EmployeeResponseDto = {
      id: employee.id,
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      role: employee.role,
      isActive: employee.isActive,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
      department_id: employee.department_id,
    };

    // Include department information if it was loaded
    if (employee.department) {
      responseDto.department = {
        id: employee.department.id,
        department_name: employee.department.department_name,
        description: employee.department.description,
      };
    }

    return responseDto;
  }
}
