import { Test, TestingModule } from '@nestjs/testing';
import { TicketController } from './ticket.controller';
import { TicketService } from './ticket.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FleetTicket } from './entities/fleet-ticket.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';

describe('TicketController', () => {
  let controller: TicketController;
  let service: TicketService;

  const mockTicketRepository = {
    createQueryBuilder: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  const mockEmployeeFleetService = {
    getEmployeeFleetIds: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TicketController],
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

    controller = module.get<TicketController>(TicketController);
    service = module.get<TicketService>(TicketService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(service).toBeDefined();
  });

  describe('adminTest', () => {
    it('should return test successful message', async () => {
      const result = await controller.adminTest();
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
      expect(result.message).toBe('Ticket module admin test successful');
    });
  });
});
