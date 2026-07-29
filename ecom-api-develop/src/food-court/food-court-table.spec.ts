import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { FoodCourtService } from './food-court.service';
import { FoodCourtTable } from './entities/food-court-table.entity';
import { FoodCategory } from './entities/food-category.entity';
import { Merchant } from './entities/merchant.entity';
import { FoodItem } from './entities/food-item.entity';
import { FoodOrder } from './entities/food-order.entity';
import { MerchantOrder } from './entities/merchant-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { CreateFoodCourtTableDto } from './dto/create-food-court-table.dto';
import { UpdateFoodCourtTableDto } from './dto/update-food-court-table.dto';
import { FileService } from '../shared/services/file.service';

describe('FoodCourtService - Table Management', () => {
  let service: FoodCourtService;
  let tableRepository: Repository<FoodCourtTable>;

  const mockTableRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FoodCourtService,
        {
          provide: getRepositoryToken(FoodCourtTable),
          useValue: mockTableRepository,
        },
        // Mock other repositories that FoodCourtService depends on
        {
          provide: getRepositoryToken(FoodCategory),
          useValue: {},
        },
        {
          provide: getRepositoryToken(Merchant),
          useValue: {},
        },
        {
          provide: getRepositoryToken(FoodItem),
          useValue: {},
        },
        {
          provide: getRepositoryToken(FoodOrder),
          useValue: {},
        },
        {
          provide: getRepositoryToken(MerchantOrder),
          useValue: {},
        },
        {
          provide: getRepositoryToken(OrderItem),
          useValue: {},
        },
        {
          provide: getRepositoryToken(OrderStatusHistory),
          useValue: {},
        },
        {
          provide: FileService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<FoodCourtService>(FoodCourtService);
    tableRepository = module.get<Repository<FoodCourtTable>>(
      getRepositoryToken(FoodCourtTable),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTable', () => {
    const createTableDto: CreateFoodCourtTableDto = {
      table_number: 'T-001',
      qr_code: 'QR-T001-XYZ123',
      is_active: true,
    };

    it('should create a table successfully', async () => {
      const expectedTable = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        ...createTableDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockTableRepository.findOne.mockResolvedValue(null);
      mockTableRepository.create.mockReturnValue(expectedTable);
      mockTableRepository.save.mockResolvedValue(expectedTable);

      const result = await service.createTable(createTableDto);

      expect(mockTableRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockTableRepository.create).toHaveBeenCalledWith(createTableDto);
      expect(mockTableRepository.save).toHaveBeenCalledWith(expectedTable);
      expect(result).toEqual(expectedTable);
    });

    it('should throw BadRequestException if table number already exists', async () => {
      const existingTable = { id: '1', table_number: 'T-001' };
      mockTableRepository.findOne.mockResolvedValueOnce(existingTable);

      await expect(service.createTable(createTableDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { table_number: createTableDto.table_number },
      });
    });

    it('should throw BadRequestException if QR code already exists', async () => {
      const existingTable = { id: '1', qr_code: 'QR-T001-XYZ123' };
      mockTableRepository.findOne
        .mockResolvedValueOnce(null) // table_number check
        .mockResolvedValueOnce(existingTable); // qr_code check

      await expect(service.createTable(createTableDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getAllTables', () => {
    it('should return all tables when no filter is provided', async () => {
      const expectedTables = [
        {
          id: '1',
          table_number: 'T-001',
          is_active: true,
          qr_link: 'http://localhost:3000/merchants?qr=undefined',
        },
        {
          id: '2',
          table_number: 'T-002',
          is_active: false,
          qr_link: 'http://localhost:3000/merchants?qr=undefined',
        },
      ];

      mockTableRepository.find.mockResolvedValue([
        { id: '1', table_number: 'T-001', is_active: true },
        { id: '2', table_number: 'T-002', is_active: false },
      ]);

      const result = await service.getAllTables();

      expect(mockTableRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { table_number: 'ASC' },
      });
      expect(result).toEqual(expectedTables);
    });

    it('should return filtered tables when isActive is provided', async () => {
      const expectedTables = [
        {
          id: '1',
          table_number: 'T-001',
          is_active: true,
          qr_link: 'http://localhost:3000/merchants?qr=undefined',
        },
      ];

      mockTableRepository.find.mockResolvedValue([
        { id: '1', table_number: 'T-001', is_active: true },
      ]);

      const result = await service.getAllTables(true);

      expect(mockTableRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        order: { table_number: 'ASC' },
      });
      expect(result).toEqual(expectedTables);
    });
  });

  describe('updateTable', () => {
    const tableId = '123e4567-e89b-12d3-a456-426614174000';
    const updateTableDto: UpdateFoodCourtTableDto = {
      table_number: 'T-002',
      is_active: false,
    };

    it('should update a table successfully', async () => {
      const existingTable = {
        id: tableId,
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
      };
      const updatedTable = { ...existingTable, ...updateTableDto };

      mockTableRepository.findOne
        .mockResolvedValueOnce(existingTable) // initial table check
        .mockResolvedValueOnce(null) // table_number uniqueness check
        .mockResolvedValueOnce(updatedTable); // final result

      mockTableRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.updateTable(tableId, updateTableDto);

      expect(mockTableRepository.update).toHaveBeenCalledWith(
        tableId,
        updateTableDto,
      );
      expect(result).toEqual(updatedTable);
    });

    it('should throw NotFoundException if table does not exist', async () => {
      mockTableRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateTable(tableId, updateTableDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteTable', () => {
    const tableId = '123e4567-e89b-12d3-a456-426614174000';

    it('should delete a table successfully', async () => {
      const existingTable = {
        id: tableId,
        table_number: 'T-001',
        is_active: true,
      };

      mockTableRepository.findOne.mockResolvedValue(existingTable);
      mockTableRepository.update.mockResolvedValue({ affected: 1 });

      await service.deleteTable(tableId);

      expect(mockTableRepository.update).toHaveBeenCalledWith(tableId, {
        is_active: false,
      });
    });

    it('should throw NotFoundException if table does not exist', async () => {
      mockTableRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteTable(tableId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
