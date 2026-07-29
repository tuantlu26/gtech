import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeFleetController } from './employee-fleet.controller';
import { EmployeeFleetService } from '../services/employee-fleet.service';
import { BulkFleetAssignmentDto } from '../dto/bulk-fleet-assignment.dto';
import {
  BusStationEmployee,
  EmployeeRole,
} from '../entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { FleetBankTransfer } from '../../fleet/entities/fleet-bank-transfer.entity';
import { EmployeeFleetAssignment } from '../entities/employee-fleet-assignment.entity';

describe('EmployeeFleetController', () => {
  let controller: EmployeeFleetController;
  let mockEmployeeFleetService: jest.Mocked<EmployeeFleetService>;

  const mockRetailer1: BusStationEmployee = {
    id: 'retailer-456',
    employeeId: 'RET001',
    fullName: 'Jane Smith',
    email: 'jane.smith@example.com',
    passwordHash: 'hashedPassword',
    role: EmployeeRole.RETAILER,
    isActive: true,
    createdAt: new Date('2024-01-20T14:30:00Z'),
    updatedAt: new Date('2024-01-20T14:30:00Z'),
    fleet_assignments: [],
  };

  const mockRetailer2: BusStationEmployee = {
    id: 'retailer-789',
    employeeId: 'RET002',
    fullName: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    passwordHash: 'hashedPassword',
    role: EmployeeRole.RETAILER,
    isActive: true,
    createdAt: new Date('2024-01-25T09:15:00Z'),
    updatedAt: new Date('2024-01-25T09:15:00Z'),
    fleet_assignments: [],
  };

  const mockFleet: Fleet = {
    id: 'fleet-123',
    name: 'Express Fleet',
    description: 'High-speed bus fleet',
    phone_number: '+84901234567',
    policy: null,
    images: null,
    is_active: true,
    created_at: new Date('2024-01-01T00:00:00Z'),
    updated_at: new Date('2024-01-01T00:00:00Z'),
    buses: [],
    employee_assignments: [],
    bank_transfers: [],
  };

  const mockAssignment: EmployeeFleetAssignment = {
    id: 'assignment-123',
    employee_id: 'employee-123',
    fleet_id: 'fleet-123',
    is_active: true,
    created_at: new Date('2024-01-15T10:30:00Z'),
    updated_at: new Date('2024-01-15T10:30:00Z'),
    employee: mockRetailer1,
    fleet: mockFleet,
  };

  const mockBankTransfer: FleetBankTransfer = {
    id: 'bank-transfer-123',
    bank_name: 'Vietcombank',
    account_name: 'Express Fleet Account',
    account_number: '1234567890',
    notes: 'Primary account for fleet operations',
    fleet_id: 'fleet-123',
    created_at: new Date('2024-01-01T00:00:00Z'),
    updated_at: new Date('2024-01-01T00:00:00Z'),
    fleet: mockFleet,
  };

  beforeEach(async () => {
    const mockService = {
      assignEmployeeToFleet: jest.fn(),
      removeEmployeeFromFleet: jest.fn(),
      toggleBulkFleetAssignments: jest.fn(),
      getEmployeeFleets: jest.fn(),
      getEmployeeBankTransfers: jest.fn(),
      getEmployeesByRole: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeeFleetController],
      providers: [
        {
          provide: EmployeeFleetService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<EmployeeFleetController>(EmployeeFleetController);
    mockEmployeeFleetService = module.get(EmployeeFleetService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getMyFleetRetailers', () => {
    it('should return employees based on role for admin user', async () => {
      // Arrange
      const userId = 'admin-123';
      const userRole = 'admin';
      const expectedEmployees = [mockRetailer1, mockRetailer2];
      mockEmployeeFleetService.getEmployeesByRole.mockResolvedValue(
        expectedEmployees,
      );

      // Act
      const result = await controller.getMyFleetRetailers(userId, userRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeesByRole).toHaveBeenCalledWith(
        userId,
        userRole,
      );
      expect(result).toEqual(expectedEmployees);
    });

    it('should return retailers from shared fleets for retailer user', async () => {
      // Arrange
      const userId = 'retailer-123';
      const userRole = 'retailer';
      const expectedRetailers = [mockRetailer1, mockRetailer2];
      mockEmployeeFleetService.getEmployeesByRole.mockResolvedValue(
        expectedRetailers,
      );

      // Act
      const result = await controller.getMyFleetRetailers(userId, userRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeesByRole).toHaveBeenCalledWith(
        userId,
        userRole,
      );
      expect(result).toEqual(expectedRetailers);
    });

    it('should return empty array for manager with no employees', async () => {
      // Arrange
      const userId = 'manager-123';
      const userRole = 'manager';
      const expectedEmployees: BusStationEmployee[] = [];
      mockEmployeeFleetService.getEmployeesByRole.mockResolvedValue(
        expectedEmployees,
      );

      // Act
      const result = await controller.getMyFleetRetailers(userId, userRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeesByRole).toHaveBeenCalledWith(
        userId,
        userRole,
      );
      expect(result).toEqual(expectedEmployees);
    });

    it('should handle service errors', async () => {
      // Arrange
      const userId = 'employee-123';
      const userRole = 'retailer';
      const serviceError = new Error('Service error');
      mockEmployeeFleetService.getEmployeesByRole.mockRejectedValue(
        serviceError,
      );

      // Act & Assert
      await expect(
        controller.getMyFleetRetailers(userId, userRole),
      ).rejects.toThrow('Service error');
      expect(mockEmployeeFleetService.getEmployeesByRole).toHaveBeenCalledWith(
        userId,
        userRole,
      );
    });
  });

  describe('assignFleet', () => {
    it('should assign employee to fleet successfully', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';
      mockEmployeeFleetService.assignEmployeeToFleet.mockResolvedValue(
        mockAssignment,
      );

      // Act
      const result = await controller.assignFleet(employeeId, fleetId);

      // Assert
      expect(
        mockEmployeeFleetService.assignEmployeeToFleet,
      ).toHaveBeenCalledWith(employeeId, fleetId);
      expect(result).toEqual(mockAssignment);
    });
  });

  describe('removeFleet', () => {
    it('should remove employee from fleet successfully', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';
      mockEmployeeFleetService.removeEmployeeFromFleet.mockResolvedValue(
        undefined,
      );

      // Act
      const result = await controller.removeFleet(employeeId, fleetId);

      // Assert
      expect(
        mockEmployeeFleetService.removeEmployeeFromFleet,
      ).toHaveBeenCalledWith(employeeId, fleetId);
      expect(result).toBeUndefined();
    });
  });

  describe('getEmployeeFleets', () => {
    it('should return employee fleet assignments', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const expectedFleets = [mockFleet];
      mockEmployeeFleetService.getEmployeeFleets.mockResolvedValue(
        expectedFleets,
      );

      // Act
      const result = await controller.getEmployeeFleets(employeeId);

      // Assert
      expect(mockEmployeeFleetService.getEmployeeFleets).toHaveBeenCalledWith(
        employeeId,
      );
      expect(result).toEqual(expectedFleets);
    });
  });

  describe('toggleBulkFleetAssignments', () => {
    it('should sync employee fleet assignments successfully', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const bulkFleetAssignmentDto: BulkFleetAssignmentDto = {
        fleetIds: ['fleet-123', 'fleet-456'],
      };
      const expectedResult = {
        assigned: ['fleet-456'],
        unassigned: ['fleet-789'],
        validFleets: [mockFleet],
      };
      mockEmployeeFleetService.toggleBulkFleetAssignments.mockResolvedValue(
        expectedResult,
      );

      // Act
      const result = await controller.toggleBulkFleetAssignments(
        employeeId,
        bulkFleetAssignmentDto,
      );

      // Assert
      expect(
        mockEmployeeFleetService.toggleBulkFleetAssignments,
      ).toHaveBeenCalledWith(employeeId, bulkFleetAssignmentDto.fleetIds);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getMyFleetBankTransfers', () => {
    it('should return bank transfers from assigned fleets', async () => {
      // Arrange
      const userId = 'employee-123';
      const expectedBankTransfers = [mockBankTransfer];
      mockEmployeeFleetService.getEmployeeBankTransfers.mockResolvedValue(
        expectedBankTransfers,
      );

      // Act
      const result = await controller.getMyFleetBankTransfers(userId);

      // Assert
      expect(
        mockEmployeeFleetService.getEmployeeBankTransfers,
      ).toHaveBeenCalledWith(userId);
      expect(result).toEqual(expectedBankTransfers);
    });

    it('should return empty array when no bank transfers found', async () => {
      // Arrange
      const userId = 'employee-123';
      const expectedBankTransfers: FleetBankTransfer[] = [];
      mockEmployeeFleetService.getEmployeeBankTransfers.mockResolvedValue(
        expectedBankTransfers,
      );

      // Act
      const result = await controller.getMyFleetBankTransfers(userId);

      // Assert
      expect(
        mockEmployeeFleetService.getEmployeeBankTransfers,
      ).toHaveBeenCalledWith(userId);
      expect(result).toEqual(expectedBankTransfers);
    });
  });

  describe('test', () => {
    it('should return test information', () => {
      // Act
      const result = controller.test();

      // Assert
      expect(result).toEqual({
        message: 'Employee Fleet module is working!',
        timestamp: expect.any(String),
        module: 'employee-fleet',
      });
      expect(result.timestamp).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      );
    });
  });
});
