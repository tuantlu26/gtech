import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { FoodCourtService } from './food-court.service';
import { FoodCourtTable } from './entities/food-court-table.entity';
import { Merchant } from './entities/merchant.entity';
import { FoodItem } from './entities/food-item.entity';
import { FoodOrder } from './entities/food-order.entity';
import { MerchantOrder } from './entities/merchant-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { FileService } from '../shared/services/file.service';
import { CreateFoodOrderDto, DeliveryType } from './dto/create-food-order.dto';
import { CreateFoodCourtTableDto } from './dto/create-food-court-table.dto';
import { UpdateFoodCourtTableDto } from './dto/update-food-court-table.dto';

describe('FoodCourtService', () => {
  let service: FoodCourtService;

  const mockTableRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockMerchantRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockFoodItemRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockOrderRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockMerchantOrderRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockOrderItemRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockStatusHistoryRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockFileService = {
    uploadImage: jest.fn(),
    deleteImage: jest.fn(),
    deleteAllImages: jest.fn(),
    getImagesByPrefix: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FoodCourtService,
        {
          provide: getRepositoryToken(FoodCourtTable),
          useValue: mockTableRepository,
        },
        {
          provide: getRepositoryToken(Merchant),
          useValue: mockMerchantRepository,
        },
        {
          provide: getRepositoryToken(FoodItem),
          useValue: mockFoodItemRepository,
        },
        {
          provide: getRepositoryToken(FoodOrder),
          useValue: mockOrderRepository,
        },
        {
          provide: getRepositoryToken(MerchantOrder),
          useValue: mockMerchantOrderRepository,
        },
        {
          provide: getRepositoryToken(OrderItem),
          useValue: mockOrderItemRepository,
        },
        {
          provide: getRepositoryToken(OrderStatusHistory),
          useValue: mockStatusHistoryRepository,
        },
        {
          provide: FileService,
          useValue: mockFileService,
        },
      ],
    }).compile();

    service = module.get<FoodCourtService>(FoodCourtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should throw BadRequestException when items array is empty', async () => {
      // Arrange
      const createOrderDto: CreateFoodOrderDto = {
        delivery_type: DeliveryType.TABLE_DELIVERY,
        food_court_table_id: '123e4567-e89b-12d3-a456-426614174000',
        items: [],
      };

      // Act & Assert
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        new BadRequestException('Order must contain at least one item'),
      );
    });

    it('should throw BadRequestException when table ID is missing for table delivery', async () => {
      // Arrange
      const createOrderDto: CreateFoodOrderDto = {
        delivery_type: DeliveryType.TABLE_DELIVERY,
        items: [
          {
            food_item_id: '123e4567-e89b-12d3-a456-426614174001',
            quantity: 1,
          },
        ],
      };

      // Act & Assert
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        new BadRequestException(
          'Table ID is required for table delivery orders',
        ),
      );
    });

    it('should throw NotFoundException when table is not found', async () => {
      // Arrange
      const createOrderDto: CreateFoodOrderDto = {
        food_court_table_id: '123e4567-e89b-12d3-a456-426614174000',
        delivery_type: DeliveryType.TABLE_DELIVERY,
        items: [
          {
            food_item_id: '123e4567-e89b-12d3-a456-426614174001',
            quantity: 1,
          },
        ],
      };

      mockTableRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.createOrder(createOrderDto)).rejects.toThrow(
        new NotFoundException('Table not found or inactive'),
      );
    });
  });

  describe('getTableById', () => {
    it('should return table when valid ID and table is active', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedTable = {
        id: tableId,
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockTableRepository.findOne.mockResolvedValue(expectedTable);

      // Act
      const actualResult = await service.getTableById(tableId);

      // Assert
      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { id: tableId, is_active: true },
      });
      expect(actualResult).toEqual(expectedTable);
    });

    it('should throw NotFoundException when table not found', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      mockTableRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.getTableById(tableId)).rejects.toThrow(
        new NotFoundException('Table not found or inactive'),
      );
      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { id: tableId, is_active: true },
      });
    });

    it('should throw NotFoundException when table is inactive', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      mockTableRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.getTableById(tableId)).rejects.toThrow(
        new NotFoundException('Table not found or inactive'),
      );
    });
  });

  describe('createTable', () => {
    it('should create table successfully with valid data', async () => {
      // Arrange
      const createTableDto: CreateFoodCourtTableDto = {
        table_number: 'T-005',
        qr_code: 'QR-T005-ABC123',
        is_active: true,
      };

      const expectedTable = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        ...createTableDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockTableRepository.findOne
        .mockResolvedValueOnce(null) // table number check
        .mockResolvedValueOnce(null); // qr code check
      mockTableRepository.create.mockReturnValue(expectedTable);
      mockTableRepository.save.mockResolvedValue(expectedTable);

      // Act
      const actualResult = await service.createTable(createTableDto);

      // Assert
      expect(mockTableRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockTableRepository.findOne).toHaveBeenNthCalledWith(1, {
        where: { table_number: createTableDto.table_number },
      });
      expect(mockTableRepository.findOne).toHaveBeenNthCalledWith(2, {
        where: { qr_code: createTableDto.qr_code },
      });
      expect(mockTableRepository.create).toHaveBeenCalledWith(createTableDto);
      expect(mockTableRepository.save).toHaveBeenCalledWith(expectedTable);
      expect(actualResult).toEqual(expectedTable);
    });

    it('should throw BadRequestException when table number already exists', async () => {
      // Arrange
      const createTableDto: CreateFoodCourtTableDto = {
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
      };

      const existingTable = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        table_number: 'T-001',
        qr_code: 'QR-T001-OLD',
        is_active: true,
      };

      mockTableRepository.findOne.mockResolvedValueOnce(existingTable);

      // Act & Assert
      await expect(service.createTable(createTableDto)).rejects.toThrow(
        new BadRequestException('Table number already exists'),
      );
      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { table_number: createTableDto.table_number },
      });
      expect(mockTableRepository.create).not.toHaveBeenCalled();
      expect(mockTableRepository.save).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when QR code already exists', async () => {
      // Arrange
      const createTableDto: CreateFoodCourtTableDto = {
        table_number: 'T-005',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
      };

      const existingTable = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
      };

      mockTableRepository.findOne
        .mockResolvedValueOnce(null) // table number check
        .mockResolvedValueOnce(existingTable); // qr code check

      // Act & Assert
      await expect(service.createTable(createTableDto)).rejects.toThrow(
        new BadRequestException('QR code already exists'),
      );
      expect(mockTableRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockTableRepository.create).not.toHaveBeenCalled();
      expect(mockTableRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('getAllTables', () => {
    it('should return all tables when no filter is provided', async () => {
      // Arrange
      const expectedTables = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          table_number: 'T-001',
          qr_code: 'QR-T001-XYZ123',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          table_number: 'T-002',
          qr_code: 'QR-T002-ABC456',
          is_active: false,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      mockTableRepository.find.mockResolvedValue(expectedTables);

      // Act
      const actualResult = await service.getAllTables();

      // Assert
      expect(mockTableRepository.find).toHaveBeenCalledWith({
        where: {},
        order: { table_number: 'ASC' },
      });
      expect(actualResult).toHaveLength(2);
      expect(actualResult[0]).toHaveProperty('qr_link');
      expect(actualResult[0].qr_link).toContain('QR-T001-XYZ123');
    });

    it('should return only active tables when isActive is true', async () => {
      // Arrange
      const expectedTables = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          table_number: 'T-001',
          qr_code: 'QR-T001-XYZ123',
          is_active: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ];

      mockTableRepository.find.mockResolvedValue(expectedTables);

      // Act
      const actualResult = await service.getAllTables(true);

      // Assert
      expect(mockTableRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        order: { table_number: 'ASC' },
      });
      expect(actualResult).toHaveLength(1);
      expect(actualResult[0].is_active).toBe(true);
    });
  });

  describe('updateTable', () => {
    it('should update table successfully with valid data', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      const updateTableDto: UpdateFoodCourtTableDto = {
        table_number: 'T-005',
        is_active: false,
      };

      const existingTable = {
        id: tableId,
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };

      const updatedTable = {
        ...existingTable,
        ...updateTableDto,
        updated_at: new Date(),
      };

      mockTableRepository.findOne
        .mockResolvedValueOnce(existingTable) // find existing table
        .mockResolvedValueOnce(null) // check table number uniqueness
        .mockResolvedValueOnce(updatedTable); // return updated table

      // Act
      const actualResult = await service.updateTable(tableId, updateTableDto);

      // Assert
      expect(mockTableRepository.findOne).toHaveBeenCalledTimes(3);
      expect(mockTableRepository.update).toHaveBeenCalledWith(
        tableId,
        updateTableDto,
      );
      expect(actualResult).toEqual(updatedTable);
    });

    it('should throw NotFoundException when table not found', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      const updateTableDto: UpdateFoodCourtTableDto = {
        table_number: 'T-005',
      };

      mockTableRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.updateTable(tableId, updateTableDto),
      ).rejects.toThrow(new NotFoundException('Table not found'));
    });
  });

  describe('deleteTable', () => {
    it('should soft delete table by setting is_active to false', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      const existingTable = {
        id: tableId,
        table_number: 'T-001',
        qr_code: 'QR-T001-XYZ123',
        is_active: true,
      };

      mockTableRepository.findOne.mockResolvedValue(existingTable);

      // Act
      await service.deleteTable(tableId);

      // Assert
      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { id: tableId },
      });
      expect(mockTableRepository.update).toHaveBeenCalledWith(tableId, {
        is_active: false,
      });
    });

    it('should throw NotFoundException when table not found', async () => {
      // Arrange
      const tableId = '123e4567-e89b-12d3-a456-426614174000';
      mockTableRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.deleteTable(tableId)).rejects.toThrow(
        new NotFoundException('Table not found'),
      );
      expect(mockTableRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('getMerchants', () => {
    it('should return all active merchants', async () => {
      // Arrange
      const expectedMerchants = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Pho Saigon',
          description: 'Authentic Vietnamese noodle soup',
          is_active: true,
          display_order: 1,
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          name: 'Banh Mi Express',
          description: 'Fresh Vietnamese sandwiches',
          is_active: true,
          display_order: 2,
        },
      ];

      mockMerchantRepository.find.mockResolvedValue(expectedMerchants);

      // Act
      const actualResult = await service.getMerchants();

      // Assert
      expect(mockMerchantRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        order: { display_order: 'ASC' },
        select: [
          'id',
          'name',
          'description',
          'cover_image',
          'logo_image',
          'contact_phone',
          'operating_hours_start',
          'operating_hours_end',
          'is_active',
          'display_order',
        ],
      });
      expect(actualResult).toEqual({ merchants: expectedMerchants });
    });

    it('should return empty array when no active merchants exist', async () => {
      // Arrange
      mockMerchantRepository.find.mockResolvedValue([]);

      // Act
      const actualResult = await service.getMerchants();

      // Assert
      expect(actualResult).toEqual({ merchants: [] });
    });
  });

  describe('getOrderDetails', () => {
    it('should return detailed order information for valid order IDs', async () => {
      // Arrange
      const orderIds = [
        '123e4567-e89b-12d3-a456-426614174000',
        '123e4567-e89b-12d3-a456-426614174001',
      ];

      const expectedOrders = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          order_number: 'FC-20240101-0001',
          delivery_type: 'table_delivery',
          total_amount: 250000,
          status: 'pending',
          payment_status: 'pending',
          ordered_at: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
          food_court_table: {
            id: 'table-123',
            table_number: 'T-001',
          },
          merchant_orders: [
            {
              id: 'merchant-order-123',
              merchant_order_number: 'M-123e4567-0001',
              subtotal_amount: 125000,
              status: 'pending',
              merchant: {
                id: 'merchant-123',
                name: 'Pho Saigon',
                description: 'Authentic Vietnamese cuisine',
              },
              order_items: [
                {
                  id: 'order-item-123',
                  quantity: 2,
                  unit_price: 85000,
                  total_price: 170000,
                  food_item: {
                    id: 'food-item-123',
                    name: 'Pho Bo',
                    description: 'Traditional Vietnamese beef noodle soup',
                    price: 85000,
                    tag: 'food',
                    merchant: {
                      id: 'merchant-1',
                      name: 'Vietnamese Restaurant',
                    },
                  },
                },
              ],
            },
          ],
        },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(expectedOrders),
      };

      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      // Act
      const actualResult = await service.getOrderDetails(orderIds);

      // Assert
      expect(mockOrderRepository.createQueryBuilder).toHaveBeenCalledWith(
        'food_order',
      );
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledTimes(6);
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'food_order.id IN (:...orderIds)',
        { orderIds },
      );
      expect(actualResult).toEqual(expectedOrders);
    });

    it('should throw BadRequestException when order IDs array is empty', async () => {
      // Arrange
      const orderIds: string[] = [];

      // Act & Assert
      await expect(service.getOrderDetails(orderIds)).rejects.toThrow(
        new BadRequestException('Order IDs array cannot be empty'),
      );
    });

    it('should throw NotFoundException when no orders found', async () => {
      // Arrange
      const orderIds = ['123e4567-e89b-12d3-a456-426614174000'];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };

      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      // Act & Assert
      await expect(service.getOrderDetails(orderIds)).rejects.toThrow(
        new NotFoundException('No orders found with the provided IDs'),
      );
    });
  });
});
