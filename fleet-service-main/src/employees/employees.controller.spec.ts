import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { AdminResetPasswordDto } from './dto/change-password.dto';
import { EmployeeQueryDto } from './dto/employee-query.dto';
import { EmployeeRole } from './entities/bus-station-employee.entity';
import {
  EmployeeResponseDto,
  PaginatedEmployeeResponseDto,
} from './dto/employee-response.dto';

describe('EmployeesController', () => {
  let controller: EmployeesController;
  let mockService: Partial<EmployeesService>;

  const mockEmployeeResponse: EmployeeResponseDto = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    employeeId: 'EMP001',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    role: EmployeeRole.OPERATOR,
    isActive: true,
    createdAt: new Date('2024-01-15T10:30:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z'),
  };

  beforeEach(async () => {
    mockService = {
      createEmployee: jest.fn(),
      findAllEmployees: jest.fn(),
      findEmployeeById: jest.fn(),
      updateEmployee: jest.fn(),
      adminResetPassword: jest.fn(),
      deactivateEmployee: jest.fn(),
      activateEmployee: jest.fn(),
      deleteEmployee: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeesController],
      providers: [
        {
          provide: EmployeesService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<EmployeesController>(EmployeesController);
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
      const expectedResult = mockEmployeeResponse;
      mockService.createEmployee = jest.fn().mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.createEmployee(inputCreateDto);

      // Assert
      expect(mockService.createEmployee).toHaveBeenCalledWith(inputCreateDto);
      expect(actualResult).toBe(expectedResult);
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
      const expectedResult: PaginatedEmployeeResponseDto = {
        data: [mockEmployeeResponse],
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      };
      mockService.findAllEmployees = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findAllEmployees(inputQuery);

      // Assert
      expect(mockService.findAllEmployees).toHaveBeenCalledWith(inputQuery);
      expect(actualResult).toBe(expectedResult);
    });
  });

  describe('findEmployeeById', () => {
    it('should return employee when found', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      const expectedResult = mockEmployeeResponse;
      mockService.findEmployeeById = jest
        .fn()
        .mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findEmployeeById(inputId);

      // Assert
      expect(mockService.findEmployeeById).toHaveBeenCalledWith(
        inputId,
        undefined,
      );
      expect(actualResult).toBe(expectedResult);
    });
  });

  describe('updateEmployee', () => {
    const inputUpdateDto: UpdateEmployeeDto = {
      fullName: 'John Updated',
      email: 'john.updated@example.com',
    };

    it('should update employee successfully', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      const expectedResult = { ...mockEmployeeResponse, ...inputUpdateDto };
      mockService.updateEmployee = jest.fn().mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.updateEmployee(
        inputId,
        inputUpdateDto,
      );

      // Assert
      expect(mockService.updateEmployee).toHaveBeenCalledWith(
        inputId,
        inputUpdateDto,
      );
      expect(actualResult).toBe(expectedResult);
    });
  });

  describe('changePassword', () => {
    const inputChangePasswordDto: AdminResetPasswordDto = {
      newPassword: 'NewPassword123!',
    };

    it('should change password successfully', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      mockService.adminResetPassword = jest.fn().mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.changePassword(
        inputId,
        inputChangePasswordDto,
      );

      // Assert
      expect(mockService.adminResetPassword).toHaveBeenCalledWith(
        inputId,
        inputChangePasswordDto,
      );
      expect(actualResult).toBeUndefined();
    });
  });

  describe('deactivateEmployee', () => {
    it('should deactivate employee successfully', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      mockService.deactivateEmployee = jest.fn().mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deactivateEmployee(inputId);

      // Assert
      expect(mockService.deactivateEmployee).toHaveBeenCalledWith(inputId);
      expect(actualResult).toBeUndefined();
    });
  });

  describe('activateEmployee', () => {
    it('should activate employee successfully', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      mockService.activateEmployee = jest.fn().mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.activateEmployee(inputId);

      // Assert
      expect(mockService.activateEmployee).toHaveBeenCalledWith(inputId);
      expect(actualResult).toBeUndefined();
    });
  });

  describe('deleteEmployee', () => {
    it('should delete employee successfully', async () => {
      // Arrange
      const inputId = mockEmployeeResponse.id;
      mockService.deleteEmployee = jest.fn().mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deleteEmployee(inputId);

      // Assert
      expect(mockService.deleteEmployee).toHaveBeenCalledWith(inputId);
      expect(actualResult).toBeUndefined();
    });
  });

  describe('healthCheck', () => {
    it('should return health check response', async () => {
      // Arrange
      const expectedTimestamp = '2024-01-15T10:30:00.000Z';
      jest
        .spyOn(Date.prototype, 'toISOString')
        .mockReturnValue(expectedTimestamp);

      // Act
      const actualResult = await controller.healthCheck();

      // Assert
      expect(actualResult).toEqual({
        message: 'Employee management module is working correctly',
        timestamp: expectedTimestamp,
      });
    });
  });
});
