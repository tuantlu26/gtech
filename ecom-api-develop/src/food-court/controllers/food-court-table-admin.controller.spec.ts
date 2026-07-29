import { Test, TestingModule } from '@nestjs/testing';
import { FoodCourtTableAdminController } from './food-court-table-admin.controller';
import { FoodCourtTableAdminService } from '../services/food-court-table-admin.service';

describe('FoodCourtTableAdminController', () => {
  let controller: FoodCourtTableAdminController;
  let service: FoodCourtTableAdminService;

  const mockTableAdminService = {
    getAllTables: jest.fn(),
    getTableById: jest.fn(),
    createTable: jest.fn(),
    updateTable: jest.fn(),
    deleteTable: jest.fn(),
    toggleTableStatus: jest.fn(),
    getTableStatistics: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FoodCourtTableAdminController],
      providers: [
        {
          provide: FoodCourtTableAdminService,
          useValue: mockTableAdminService,
        },
      ],
    }).compile();

    controller = module.get<FoodCourtTableAdminController>(
      FoodCourtTableAdminController,
    );
    service = module.get<FoodCourtTableAdminService>(
      FoodCourtTableAdminService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have admin test endpoint', () => {
    const result = controller.testAdminAccess();
    expect(result).toHaveProperty('message');
    expect(result).toHaveProperty('timestamp');
    expect(result.message).toBe(
      'Food court table management admin access confirmed',
    );
  });

  describe('getAllTables', () => {
    it('should call service getAllTables method', async () => {
      const mockResponse = {
        tables: [],
        total: 0,
        page: 1,
        limit: 10,
        pages: 0,
      };
      mockTableAdminService.getAllTables.mockResolvedValue(mockResponse);

      const result = await controller.getAllTables(1, 10);

      expect(service.getAllTables).toHaveBeenCalledWith(
        1,
        10,
        undefined,
        undefined,
      );
      expect(result).toEqual(mockResponse);
    });
  });
});
