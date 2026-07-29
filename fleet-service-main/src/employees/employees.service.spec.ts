import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EmployeesService } from './employees.service';
import {
  BusStationEmployee,
  EmployeeRole,
} from './entities/bus-station-employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import {
  ChangePasswordDto,
  AdminResetPasswordDto,
} from './dto/change-password.dto';
import { EmployeeQueryDto } from './dto/employee-query.dto';

describe('EmployeesService', () => {
  let service: EmployeesService;
  let mockRepository: Partial<Repository<BusStationEmployee>>;

  const mockEmployee: BusStationEmployee = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    employeeId: 'EMP001',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: 'hashedPassword123',
    role: EmployeeRole.OPERATOR,
    isActive: true,
    createdAt: new Date('2024-01-15T10:30:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z'),
    fleet_assignments: [],
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        {
          provide: getRepositoryToken(BusStationEmployee),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<EmployeesService>(EmployeesService);
  });

  describe('createEmployee', () => {
    const inputCreateDto: CreateEmployeeDto = {
      employeeId: 'EMP001',
      fullName: 'John Doe',
      email: 'john.doe@example.com',
      password: 'Password123!',
      role: EmployeeRole.OPERATOR,
      isActive: true,
    };

    it('should create employee successfully', async () => {
      // Arrange
      const expectedEmployee = { ...mockEmployee };
      mockRepository.findOne = jest.fn().mockResolvedValue(null);
      mockRepository.create = jest.fn().mockReturnValue(expectedEmployee);
      mockRepository.save = jest.fn().mockResolvedValue(expectedEmployee);
      jest
        .spyOn(bcrypt, 'hash')
        .mockResolvedValue('hashedPassword123' as never);

      // Act
      const actualResult = await service.createEmployee(inputCreateDto);

      // Assert
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: [
          { employeeId: inputCreateDto.employeeId },
          { email: inputCreateDto.email },
        ],
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(inputCreateDto.password, 10);
      expect(mockRepository.create).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
      expect(actualResult.id).toBe(expectedEmployee.id);
      expect(actualResult.employeeId).toBe(expectedEmployee.employeeId);
    });

    it('should throw ConflictException when employee ID already exists', async () => {
      // Arrange
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);

      // Act & Assert
      await expect(service.createEmployee(inputCreateDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException when email already exists', async () => {
      // Arrange
      const existingEmployee = { ...mockEmployee, employeeId: 'EMP002' };
      mockRepository.findOne = jest.fn().mockResolvedValue(existingEmployee);

      // Act & Assert
      await expect(service.createEmployee(inputCreateDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAllEmployees', () => {
    const inputQuery: EmployeeQueryDto = {
      page: 1,
      limit: 10,
      search: 'John',
      role: EmployeeRole.OPERATOR,
      isActive: true,
      sortBy: 'fullName',
      sortOrder: 'ASC',
    };

    it('should return paginated employees', async () => {
      // Arrange
      const expectedEmployees = [mockEmployee];
      const expectedTotal = 1;
      mockRepository.findAndCount = jest
        .fn()
        .mockResolvedValue([expectedEmployees, expectedTotal]);

      // Act
      const actualResult = await service.findAllEmployees(inputQuery);

      // Assert
      expect(mockRepository.findAndCount).toHaveBeenCalled();
      expect(actualResult.data).toHaveLength(1);
      expect(actualResult.total).toBe(expectedTotal);
      expect(actualResult.page).toBe(inputQuery.page);
      expect(actualResult.limit).toBe(inputQuery.limit);
      expect(actualResult.totalPages).toBe(1);
    });
  });

  describe('findEmployeeById', () => {
    it('should return employee when found', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);

      // Act
      const actualResult = await service.findEmployeeById(inputId);

      // Assert
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: inputId },
        relations: [],
      });
      expect(actualResult.id).toBe(mockEmployee.id);
    });

    it('should throw NotFoundException when employee not found', async () => {
      // Arrange
      const inputId = 'non-existent-id';
      mockRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.findEmployeeById(inputId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateEmployee', () => {
    const inputUpdateDto: UpdateEmployeeDto = {
      fullName: 'John Updated',
      email: 'john.updated@example.com',
    };

    it('should update employee successfully', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      const updatedEmployee = { ...mockEmployee, ...inputUpdateDto };
      mockRepository.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockEmployee)
        .mockResolvedValueOnce(null);
      mockRepository.save = jest.fn().mockResolvedValue(updatedEmployee);

      // Act
      const actualResult = await service.updateEmployee(
        inputId,
        inputUpdateDto,
      );

      // Assert
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: inputId },
      });
      expect(mockRepository.save).toHaveBeenCalled();
      expect(actualResult.fullName).toBe(inputUpdateDto.fullName);
      expect(actualResult.email).toBe(inputUpdateDto.email);
    });

    it('should throw NotFoundException when employee not found', async () => {
      // Arrange
      const inputId = 'non-existent-id';
      mockRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.updateEmployee(inputId, inputUpdateDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('changePassword', () => {
    const inputChangePasswordDto: ChangePasswordDto = {
      currentPassword: 'CurrentPassword123!',
      newPassword: 'NewPassword123!',
    };

    it('should change password successfully', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);
      mockRepository.save = jest.fn().mockResolvedValue(mockEmployee);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      jest
        .spyOn(bcrypt, 'hash')
        .mockResolvedValue('newHashedPassword' as never);

      // Act
      await service.changePassword(inputId, inputChangePasswordDto);

      // Assert
      expect(bcrypt.compare).toHaveBeenCalledWith(
        inputChangePasswordDto.currentPassword,
        mockEmployee.passwordHash,
      );
      expect(bcrypt.hash).toHaveBeenCalledWith(
        inputChangePasswordDto.newPassword,
        10,
      );
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException when current password is incorrect', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      // Act & Assert
      await expect(
        service.changePassword(inputId, inputChangePasswordDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('adminResetPassword', () => {
    const inputAdminResetPasswordDto: AdminResetPasswordDto = {
      newPassword: 'NewPassword123!',
    };

    it('should reset password successfully without current password', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);
      mockRepository.save = jest.fn().mockResolvedValue(mockEmployee);
      jest
        .spyOn(bcrypt, 'hash')
        .mockResolvedValue('newHashedPassword' as never);

      // Act
      await service.adminResetPassword(inputId, inputAdminResetPasswordDto);

      // Assert
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: inputId },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(
        inputAdminResetPasswordDto.newPassword,
        10,
      );
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException when employee not found', async () => {
      // Arrange
      const inputId = 'non-existent-id';
      mockRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.adminResetPassword(inputId, inputAdminResetPasswordDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deactivateEmployee', () => {
    it('should deactivate employee successfully', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      const deactivatedEmployee = { ...mockEmployee, isActive: false };
      mockRepository.findOne = jest.fn().mockResolvedValue(mockEmployee);
      mockRepository.save = jest.fn().mockResolvedValue(deactivatedEmployee);

      // Act
      await service.deactivateEmployee(inputId);

      // Assert
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: inputId },
      });
      expect(mockRepository.save).toHaveBeenCalled();
    });
  });

  describe('deleteEmployee', () => {
    it('should delete employee successfully', async () => {
      // Arrange
      const inputId = mockEmployee.id;
      mockRepository.delete = jest.fn().mockResolvedValue({ affected: 1 });

      // Act
      await service.deleteEmployee(inputId);

      // Assert
      expect(mockRepository.delete).toHaveBeenCalledWith(inputId);
    });

    it('should throw NotFoundException when employee not found', async () => {
      // Arrange
      const inputId = 'non-existent-id';
      mockRepository.delete = jest.fn().mockResolvedValue({ affected: 0 });

      // Act & Assert
      await expect(service.deleteEmployee(inputId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // TODO: Add tests for department functionality
  // Tests would include:
  // - Filtering employees by department_id
  // - Including department information in responses
  // - Creating employees with department assignment
  // - Updating employee department assignments
});
