import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { TicketService } from './ticket.service';
import {
  FleetTicket,
  TicketStatus,
  SaleChannel,
} from './entities/fleet-ticket.entity';
import { GetTicketsQueryDto } from './dto/ticket-query.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';

describe('TicketService', () => {
  let service: TicketService;
  let mockTicketRepository: Partial<Repository<FleetTicket>>;
  let mockEmployeeFleetService: Partial<EmployeeFleetService>;

  const mockTicket: FleetTicket = {
    id: 'ticket-123',
    ticket_number: 'TKT-ABC123',
    bus_schedule_id: 'schedule-123',
    dropoff_id: 'dropoff-123',
    departure_date: new Date('2024-12-26'),
    departure_time: '08:00:00',
    price: 150000,
    customer_name: 'John Doe',
    customer_phone: '0901234567',
    customer_email: 'john@example.com',
    status: TicketStatus.ACTIVE,
    sale_channel: SaleChannel.ONLINE,
    issued_by_employee_id: 'retailer-123',
    created_at: new Date(),
    updated_at: new Date(),
  } as FleetTicket;

  const mockQueryDto: GetTicketsQueryDto = {
    page: 1,
    limit: 20,
    sort_by: 'created_at',
    sort_order: 'DESC',
  };

  beforeEach(async () => {
    mockTicketRepository = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
    };

    mockEmployeeFleetService = {
      getEmployeeFleetIds: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketService,
        {
          provide: getRepositoryToken(FleetTicket),
          useValue: mockTicketRepository,
        },
        {
          provide: EmployeeFleetService,
          useValue: mockEmployeeFleetService,
        },
      ],
    }).compile();

    service = module.get<TicketService>(TicketService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    const userId = 'user-123';
    const userRole = EmployeeRole.RETAILER;

    it('should return tickets with issued_by_employee_id filter', async () => {
      // Arrange
      const queryDto = {
        ...mockQueryDto,
        issued_by_employee_id: 'retailer-123',
      };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      expect(mockTicketRepository.createQueryBuilder).toHaveBeenCalledWith(
        'ticket',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :issued_by_employee_id',
        {
          issued_by_employee_id: 'retailer-123',
        },
      );
      expect(result).toEqual({
        tickets: expectedTickets,
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should not apply issued_by_employee_id filter when not provided', async () => {
      // Arrange
      const queryDto = { ...mockQueryDto };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :issued_by_employee_id',
        expect.any(Object),
      );
      expect(result.tickets).toEqual(expectedTickets);
    });

    it('should apply multiple filters including issued_by_employee_id', async () => {
      // Arrange
      const queryDto = {
        ...mockQueryDto,
        issued_by_employee_id: 'retailer-123',
        status: TicketStatus.ACTIVE,
        fleet_id: 'fleet-123',
      };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :issued_by_employee_id',
        {
          issued_by_employee_id: 'retailer-123',
        },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.status = :status',
        { status: TicketStatus.ACTIVE },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'fleet.id = :fleet_id',
        { fleet_id: 'fleet-123' },
      );
      expect(result.tickets).toEqual(expectedTickets);
    });

    it('should handle role-based access control for retailers', async () => {
      // Arrange
      const queryDto = { ...mockQueryDto };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeeFleetIds).toHaveBeenCalledWith(
        userId,
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'fleet.id IN (:...assignedFleetIds)',
        { assignedFleetIds: ['fleet-123'] },
      );
      expect(result.tickets).toEqual(expectedTickets);
    });

    it('should allow admin to see all tickets without restrictions', async () => {
      // Arrange
      const adminUserId = 'admin-123';
      const adminRole = EmployeeRole.ADMIN;
      const queryDto = { ...mockQueryDto };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.findAll(queryDto, adminUserId, adminRole);

      // Assert
      expect(
        mockEmployeeFleetService.getEmployeeFleetIds,
      ).not.toHaveBeenCalled();
      expect(result.tickets).toEqual(expectedTickets);
    });

    it('should apply fleet filtering for retailers when issued_by_employee_id is not provided', async () => {
      // Arrange
      const queryDto = { ...mockQueryDto }; // No issued_by_employee_id
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123', 'fleet-456']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      expect(mockEmployeeFleetService.getEmployeeFleetIds).toHaveBeenCalledWith(
        userId,
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'fleet.id IN (:...assignedFleetIds)',
        { assignedFleetIds: ['fleet-123', 'fleet-456'] },
      );
      expect(result.tickets).toEqual(expectedTickets);
    });

    it('should NOT apply fleet filtering for retailers when issued_by_employee_id is provided', async () => {
      // Arrange
      const queryDto = {
        ...mockQueryDto,
        issued_by_employee_id: 'employee-456',
      };
      const expectedTickets = [mockTicket];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue(expectedTickets),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findAll(queryDto, userId, userRole);

      // Assert
      // Should not call getEmployeeFleetIds when issued_by_employee_id is provided
      expect(
        mockEmployeeFleetService.getEmployeeFleetIds,
      ).not.toHaveBeenCalled();
      // Should not apply fleet filtering
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'fleet.id IN (:...assignedFleetIds)',
        expect.any(Object),
      );
      // But should apply the issued_by_employee_id filter (this is handled in applyFilters)
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ticket.issued_by_employee_id = :issued_by_employee_id',
        { issued_by_employee_id: 'employee-456' },
      );
      expect(result.tickets).toEqual(expectedTickets);
    });
  });

  describe('findOne', () => {
    const ticketId = 'ticket-123';
    const userId = 'user-123';
    const userRole = EmployeeRole.RETAILER;

    it('should return ticket when found and accessible', async () => {
      // Arrange
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockTicket),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.findOne(ticketId, userId, userRole);

      // Assert
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('ticket.id = :id', {
        id: ticketId,
      });
      expect(result).toEqual(mockTicket);
    });

    it('should throw NotFoundException when ticket not found', async () => {
      // Arrange
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act & Assert
      await expect(service.findOne(ticketId, userId, userRole)).rejects.toThrow(
        new NotFoundException(`Ticket with ID ${ticketId} not found`),
      );
    });
  });

  describe('update', () => {
    const ticketId = 'ticket-123';
    const userId = 'user-123';
    const userRole = EmployeeRole.RETAILER;
    const updateDto: UpdateTicketDto = {
      customer_name: 'Updated Name',
      notes: 'Updated notes',
    };

    it('should update ticket successfully', async () => {
      // Arrange
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockTicket),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockTicketRepository.update = jest
        .fn()
        .mockResolvedValue({ affected: 1 });
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act
      const result = await service.update(
        ticketId,
        updateDto,
        userId,
        userRole,
      );

      // Assert
      expect(mockTicketRepository.update).toHaveBeenCalledWith(
        ticketId,
        updateDto,
      );
      expect(result).toEqual(mockTicket);
    });

    it('should throw NotFoundException when ticket not found for update', async () => {
      // Arrange
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };

      mockTicketRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);
      mockEmployeeFleetService.getEmployeeFleetIds = jest
        .fn()
        .mockResolvedValue(['fleet-123']);

      // Act & Assert
      await expect(
        service.update(ticketId, updateDto, userId, userRole),
      ).rejects.toThrow(
        new NotFoundException(`Ticket with ID ${ticketId} not found`),
      );
    });
  });
});
