import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { EmployeeFleetService } from './employee-fleet.service';
import { EmployeeFleetAssignment } from '../entities/employee-fleet-assignment.entity';
import {
  BusStationEmployee,
  EmployeeRole,
} from '../entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { FleetBankTransfer } from '../../fleet/entities/fleet-bank-transfer.entity';

describe('EmployeeFleetService', () => {
  let service: EmployeeFleetService;
  let mockAssignmentRepository: Partial<Repository<EmployeeFleetAssignment>>;
  let mockEmployeeRepository: Partial<Repository<BusStationEmployee>>;
  let mockFleetRepository: Partial<Repository<Fleet>>;
  let mockFleetBankTransferRepository: Partial<Repository<FleetBankTransfer>>;

  const mockEmployee: BusStationEmployee = {
    id: 'employee-123',
    employeeId: 'EMP001',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: 'hashedPassword',
    role: EmployeeRole.RETAILER,
    isActive: true,
    createdAt: new Date('2024-01-15T10:30:00Z'),
    updatedAt: new Date('2024-01-15T10:30:00Z'),
    fleet_assignments: [],
  };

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
    employee: mockEmployee,
    fleet: mockFleet,
  };

  beforeEach(async () => {
    mockAssignmentRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    mockEmployeeRepository = {
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    mockFleetRepository = {
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
      find: jest.fn(),
    };

    mockFleetBankTransferRepository = {
      createQueryBuilder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeeFleetService,
        {
          provide: getRepositoryToken(EmployeeFleetAssignment),
          useValue: mockAssignmentRepository,
        },
        {
          provide: getRepositoryToken(BusStationEmployee),
          useValue: mockEmployeeRepository,
        },
        {
          provide: getRepositoryToken(Fleet),
          useValue: mockFleetRepository,
        },
        {
          provide: getRepositoryToken(FleetBankTransfer),
          useValue: mockFleetBankTransferRepository,
        },
      ],
    }).compile();

    service = module.get<EmployeeFleetService>(EmployeeFleetService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getEmployeesByRole', () => {
    const currentUserId = 'employee-123';

    it('should return all employees for admin user', async () => {
      // Arrange
      const userRole = 'admin';
      const expectedEmployees = [mockEmployee, mockRetailer1, mockRetailer2];

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(expectedEmployees),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getEmployeesByRole(currentUserId, userRole);

      // Assert
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: currentUserId },
      });
      expect(mockEmployeeRepository.createQueryBuilder).toHaveBeenCalledWith(
        'employee',
      );
      expect(mockQueryBuilder.select).toHaveBeenCalledWith([
        'employee.id',
        'employee.fullName',
        'employee.email',
        'employee.phoneNumber',
        'employee.role',
        'employee.createdAt',
        'employee.updatedAt',
      ]);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'employee.isActive = :isActive',
        { isActive: true },
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'employee.fullName',
        'ASC',
      );
      expect(result).toEqual(expectedEmployees);
    });

    it('should return all employees for manager user', async () => {
      // Arrange
      const userRole = 'manager';
      const expectedEmployees = [mockEmployee, mockRetailer1];

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      const mockQueryBuilder = {
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(expectedEmployees),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getEmployeesByRole(currentUserId, userRole);

      // Assert
      expect(result).toEqual(expectedEmployees);
    });

    it('should return retailers from shared fleets for retailer user', async () => {
      // Arrange
      const userRole = 'retailer';
      const currentUserFleetIds = ['fleet-123', 'fleet-456'];
      const expectedRetailers = [mockRetailer1, mockRetailer2];

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      // Mock getEmployeeFleetIds
      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        distinct: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(expectedRetailers),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getEmployeesByRole(currentUserId, userRole);

      // Assert
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: currentUserId },
      });
      expect(service.getEmployeeFleetIds).toHaveBeenCalledWith(currentUserId);
      expect(mockEmployeeRepository.createQueryBuilder).toHaveBeenCalledWith(
        'employee',
      );
      expect(mockQueryBuilder.innerJoin).toHaveBeenCalledWith(
        'employee.fleet_assignments',
        'assignment',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'assignment.is_active = :isActive',
        { isActive: true },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'assignment.fleet_id IN (:...fleetIds)',
        {
          fleetIds: currentUserFleetIds,
        },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.role = :role',
        { role: 'retailer' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.isActive = :isActive',
        { isActive: true },
      );
      expect(result).toEqual(expectedRetailers);
    });

    it('should return only current user when retailer has no fleet assignments', async () => {
      // Arrange
      const userRole = 'retailer';
      const currentUserFleetIds: string[] = [];

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      // Act
      const result = await service.getEmployeesByRole(currentUserId, userRole);

      // Assert
      expect(result).toEqual([mockEmployee]);
    });

    it('should return empty array for unknown role', async () => {
      // Arrange
      const userRole = 'unknown';

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      // Act
      const result = await service.getEmployeesByRole(currentUserId, userRole);

      // Assert
      expect(result).toEqual([]);
    });

    it('should throw NotFoundException when current user not found', async () => {
      // Arrange
      const userRole = 'admin';
      mockEmployeeRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getEmployeesByRole(currentUserId, userRole),
      ).rejects.toThrow(
        new NotFoundException(`Employee with ID ${currentUserId} not found`),
      );
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: currentUserId },
      });
    });
  });

  describe('getRetailersBySharedFleets', () => {
    const currentUserId = 'employee-123';

    it('should return other retailers from shared fleets', async () => {
      // Arrange
      const currentUserFleetIds = ['fleet-123', 'fleet-456'];
      const expectedRetailers = [mockRetailer1, mockRetailer2];

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);

      // Mock getEmployeeFleetIds
      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        distinct: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(expectedRetailers),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getRetailersBySharedFleets(currentUserId);

      // Assert
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: currentUserId },
      });
      expect(service.getEmployeeFleetIds).toHaveBeenCalledWith(currentUserId);
      expect(mockEmployeeRepository.createQueryBuilder).toHaveBeenCalledWith(
        'employee',
      );
      expect(mockQueryBuilder.innerJoin).toHaveBeenCalledWith(
        'employee.fleet_assignments',
        'assignment',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'assignment.is_active = :isActive',
        { isActive: true },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'assignment.fleet_id IN (:...fleetIds)',
        {
          fleetIds: currentUserFleetIds,
        },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.id != :currentUserId',
        { currentUserId },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.role = :role',
        { role: 'retailer' },
      );
      expect(mockQueryBuilder.select).toHaveBeenCalledWith([
        'employee.id',
        'employee.fullName',
        'employee.email',
        'employee.phoneNumber',
        'employee.role',
        'employee.createdAt',
        'employee.updatedAt',
      ]);
      expect(mockQueryBuilder.distinct).toHaveBeenCalledWith(true);
      expect(result).toEqual(expectedRetailers);
    });

    it('should throw NotFoundException when current user not found', async () => {
      // Arrange
      mockEmployeeRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getRetailersBySharedFleets(currentUserId),
      ).rejects.toThrow(
        new NotFoundException(`Employee with ID ${currentUserId} not found`),
      );
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: currentUserId },
      });
    });

    it('should return empty array when user has no fleet assignments', async () => {
      // Arrange
      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      jest.spyOn(service, 'getEmployeeFleetIds').mockResolvedValue([]);

      // Act
      const result = await service.getRetailersBySharedFleets(currentUserId);

      // Assert
      expect(result).toEqual([]);
      expect(service.getEmployeeFleetIds).toHaveBeenCalledWith(currentUserId);
    });

    it('should return empty array when no other retailers in shared fleets', async () => {
      // Arrange
      const currentUserFleetIds = ['fleet-123'];
      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        distinct: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getRetailersBySharedFleets(currentUserId);

      // Assert
      expect(result).toEqual([]);
      expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });

    it('should exclude current user from results', async () => {
      // Arrange
      const currentUserFleetIds = ['fleet-123'];
      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        distinct: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockRetailer1]),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getRetailersBySharedFleets(currentUserId);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.id != :currentUserId',
        { currentUserId },
      );
      expect(result).toEqual([mockRetailer1]);
      expect(result).not.toContain(mockEmployee);
    });

    it('should only return users with retailer role', async () => {
      // Arrange
      const currentUserFleetIds = ['fleet-123'];
      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      jest
        .spyOn(service, 'getEmployeeFleetIds')
        .mockResolvedValue(currentUserFleetIds);

      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        distinct: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockRetailer1]),
      };

      mockEmployeeRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.getRetailersBySharedFleets(currentUserId);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'employee.role = :role',
        { role: 'retailer' },
      );
      expect(result).toEqual([mockRetailer1]);
    });
  });

  describe('assignEmployeeToFleet', () => {
    it('should assign employee to fleet successfully', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      mockFleetRepository.findOne = jest.fn().mockResolvedValue(mockFleet);
      mockAssignmentRepository.findOne = jest.fn().mockResolvedValue(null);
      mockAssignmentRepository.create = jest
        .fn()
        .mockReturnValue(mockAssignment);
      mockAssignmentRepository.save = jest
        .fn()
        .mockResolvedValue(mockAssignment);

      // Act
      const result = await service.assignEmployeeToFleet(employeeId, fleetId);

      // Assert
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { id: employeeId },
      });
      expect(mockFleetRepository.findOne).toHaveBeenCalledWith({
        where: { id: fleetId },
      });
      expect(mockAssignmentRepository.create).toHaveBeenCalledWith({
        employee_id: employeeId,
        fleet_id: fleetId,
        is_active: true,
      });
      expect(result).toEqual(mockAssignment);
    });

    it('should throw NotFoundException when employee not found', async () => {
      // Arrange
      const employeeId = 'non-existent-employee';
      const fleetId = 'fleet-123';

      mockEmployeeRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.assignEmployeeToFleet(employeeId, fleetId),
      ).rejects.toThrow(
        new NotFoundException(`Employee with ID ${employeeId} not found`),
      );
    });

    it('should throw NotFoundException when fleet not found', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'non-existent-fleet';

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      mockFleetRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.assignEmployeeToFleet(employeeId, fleetId),
      ).rejects.toThrow(
        new NotFoundException(`Fleet with ID ${fleetId} not found`),
      );
    });

    it('should throw ConflictException when employee already assigned to fleet', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';
      const existingAssignment = { ...mockAssignment, is_active: true };

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      mockFleetRepository.findOne = jest.fn().mockResolvedValue(mockFleet);
      mockAssignmentRepository.findOne = jest
        .fn()
        .mockResolvedValue(existingAssignment);

      // Act & Assert
      await expect(
        service.assignEmployeeToFleet(employeeId, fleetId),
      ).rejects.toThrow(ConflictException);
    });

    it('should reactivate inactive assignment', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';
      const inactiveAssignment = { ...mockAssignment, is_active: false };
      const reactivatedAssignment = { ...mockAssignment, is_active: true };

      mockEmployeeRepository.findOne = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      mockFleetRepository.findOne = jest.fn().mockResolvedValue(mockFleet);
      mockAssignmentRepository.findOne = jest
        .fn()
        .mockResolvedValue(inactiveAssignment);
      mockAssignmentRepository.save = jest
        .fn()
        .mockResolvedValue(reactivatedAssignment);

      // Act
      const result = await service.assignEmployeeToFleet(employeeId, fleetId);

      // Assert
      expect(inactiveAssignment.is_active).toBe(true);
      expect(mockAssignmentRepository.save).toHaveBeenCalledWith(
        inactiveAssignment,
      );
      expect(result).toEqual(reactivatedAssignment);
    });
  });

  describe('getEmployeeFleetIds', () => {
    it('should return array of fleet IDs for employee', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const expectedFleetIds = ['fleet-123', 'fleet-456'];
      const mockAssignments = [
        { fleet_id: 'fleet-123' },
        { fleet_id: 'fleet-456' },
      ];

      mockAssignmentRepository.find = jest
        .fn()
        .mockResolvedValue(mockAssignments);

      // Act
      const result = await service.getEmployeeFleetIds(employeeId);

      // Assert
      expect(mockAssignmentRepository.find).toHaveBeenCalledWith({
        where: { employee_id: employeeId, is_active: true },
        select: ['fleet_id'],
      });
      expect(result).toEqual(expectedFleetIds);
    });

    it('should return empty array when employee has no fleet assignments', async () => {
      // Arrange
      const employeeId = 'employee-123';
      mockAssignmentRepository.find = jest.fn().mockResolvedValue([]);

      // Act
      const result = await service.getEmployeeFleetIds(employeeId);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('removeEmployeeFromFleet', () => {
    it('should remove employee from fleet successfully', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';
      const activeAssignment = { ...mockAssignment, is_active: true };

      mockAssignmentRepository.findOne = jest
        .fn()
        .mockResolvedValue(activeAssignment);
      mockAssignmentRepository.save = jest
        .fn()
        .mockResolvedValue({ ...activeAssignment, is_active: false });

      // Act
      await service.removeEmployeeFromFleet(employeeId, fleetId);

      // Assert
      expect(mockAssignmentRepository.findOne).toHaveBeenCalledWith({
        where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
      });
      expect(activeAssignment.is_active).toBe(false);
      expect(mockAssignmentRepository.save).toHaveBeenCalledWith(
        activeAssignment,
      );
    });

    it('should throw NotFoundException when assignment not found', async () => {
      // Arrange
      const employeeId = 'employee-123';
      const fleetId = 'fleet-123';

      mockAssignmentRepository.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.removeEmployeeFromFleet(employeeId, fleetId),
      ).rejects.toThrow(new NotFoundException('Fleet assignment not found'));
    });
  });
});
