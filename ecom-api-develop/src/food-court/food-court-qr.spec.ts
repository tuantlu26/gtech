import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { FoodCourtService } from './food-court.service';
import { FoodCourtTable } from './entities/food-court-table.entity';
import { Merchant } from './entities/merchant.entity';
import { FoodItem } from './entities/food-item.entity';
import { FoodOrder } from './entities/food-order.entity';
import { MerchantOrder } from './entities/merchant-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { FileService } from '../shared/services/file.service';
import { FoodTag } from './enums/food-tag.enum';

describe('FoodCourtService - QR Merchants', () => {
  let service: FoodCourtService;

  const mockTableRepository = {
    findOne: jest.fn(),
  };

  const mockMerchantRepository = {
    find: jest.fn(),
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
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getMerchantsByQR', () => {
    const qrCode = 'QR-T001-XYZ123';

    const mockTable = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      table_number: 'T-001',
      qr_code: 'QR-T001-XYZ123',
      is_active: true,
    };

    const mockCategories = [
      {
        id: 'cat-1',
        name: 'Main Dishes',
        description: 'Primary meals and entrees',
        icon_url: 'https://example.com/icons/main-dishes.png',
        color_code: '#FF5722',
        display_order: 1,
        is_active: true,
      },
      {
        id: 'cat-2',
        name: 'Beverages',
        description: 'Drinks and refreshments',
        icon_url: 'https://example.com/icons/beverages.png',
        color_code: '#2196F3',
        display_order: 2,
        is_active: true,
      },
    ];

    const mockFoodItems = [
      {
        id: 'item-1',
        name: 'Pho Bo',
        description: 'Traditional Vietnamese beef noodle soup',
        price: 85000,
        image_url: 'https://example.com/images/pho-bo.jpg',
        images: null,
        is_available: true,
        preparation_time_minutes: 15,
        display_order: 1,
        is_highlighted: false,
        tag: FoodTag.FOOD,
      },
      {
        id: 'item-2',
        name: 'Vietnamese Coffee',
        description: 'Strong coffee with condensed milk',
        price: 25000,
        image_url: 'https://example.com/images/coffee.jpg',
        images: null,
        is_available: true,
        preparation_time_minutes: 5,
        display_order: 1,
        is_highlighted: true,
        tag: FoodTag.DRINK,
      },
    ];

    const mockMerchants = [
      {
        id: 'merchant-1',
        name: 'Delicious Food Co.',
        description: 'Authentic Vietnamese cuisine with fresh ingredients',
        cover_image: null,
        logo_image: null,
        contact_phone: '+84901234567',
        operating_hours_start: '08:00:00',
        operating_hours_end: '22:00:00',
        display_order: 1,
        food_items: mockFoodItems,
      },
    ];

    it('should return complete menu data for valid QR code', async () => {
      mockTableRepository.findOne.mockResolvedValue(mockTable);
      mockMerchantRepository.find.mockResolvedValue(mockMerchants);

      const result = await service.getMerchantsByQR(qrCode);

      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { qr_code: qrCode, is_active: true },
        select: ['id', 'table_number', 'qr_code', 'is_active'],
      });

      expect(mockMerchantRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        order: { display_order: 'ASC' },
        relations: ['food_items'],
        select: [
          'id',
          'name',
          'description',
          'cover_image',
          'logo_image',
          'contact_phone',
          'operating_hours_start',
          'operating_hours_end',
          'display_order',
        ],
      });

      expect(result).toEqual({
        table: mockTable,
        merchants: [
          {
            id: 'merchant-1',
            name: 'Delicious Food Co.',
            description: 'Authentic Vietnamese cuisine with fresh ingredients',
            cover_image: null,
            logo_image: null,
            contact_phone: '+84901234567',
            operating_hours_start: '08:00:00',
            operating_hours_end: '22:00:00',
            display_order: 1,
            food_items: [
              {
                id: 'item-1',
                name: 'Pho Bo',
                description: 'Traditional Vietnamese beef noodle soup',
                price: 85000,
                image_url: 'https://example.com/images/pho-bo.jpg',
                images: null,
                is_available: true,
                preparation_time_minutes: 15,
                display_order: 1,
                is_highlighted: false,
                tag: FoodTag.FOOD,
                tag_name: 'Food & Meals',
                tag_color: '#FF5722',
                tag_icon: '🍽️',
              },
              {
                id: 'item-2',
                name: 'Vietnamese Coffee',
                description: 'Strong coffee with condensed milk',
                price: 25000,
                image_url: 'https://example.com/images/coffee.jpg',
                images: null,
                is_available: true,
                preparation_time_minutes: 5,
                display_order: 1,
                is_highlighted: true,
                tag: FoodTag.DRINK,
                tag_name: 'Drinks & Beverages',
                tag_color: '#2196F3',
                tag_icon: '🥤',
              },
            ],
          },
        ],
      });
    });

    it('should throw NotFoundException for invalid QR code', async () => {
      mockTableRepository.findOne.mockResolvedValue(null);

      await expect(service.getMerchantsByQR('INVALID-QR')).rejects.toThrow(
        NotFoundException,
      );

      expect(mockTableRepository.findOne).toHaveBeenCalledWith({
        where: { qr_code: 'INVALID-QR', is_active: true },
        select: ['id', 'table_number', 'qr_code', 'is_active'],
      });
    });

    it('should throw NotFoundException for inactive table', async () => {
      mockTableRepository.findOne.mockResolvedValue(null);

      await expect(service.getMerchantsByQR(qrCode)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should filter out unavailable food items', async () => {
      const mockMerchantsWithUnavailableItems = [
        {
          ...mockMerchants[0],
          food_items: [
            ...mockFoodItems,
            {
              id: 'item-3',
              name: 'Unavailable Item',
              description: 'This item is not available',
              price: 50000,
              image_url: null,
              images: null,
              is_available: false, // This should be filtered out
              preparation_time_minutes: 10,
              display_order: 3,
              is_highlighted: false,
              tag: FoodTag.FOOD,
            },
          ],
        },
      ];

      mockTableRepository.findOne.mockResolvedValue(mockTable);
      mockMerchantRepository.find.mockResolvedValue(
        mockMerchantsWithUnavailableItems,
      );

      const result = await service.getMerchantsByQR(qrCode);

      // Should only include available items (2 out of 3 items)
      expect(result.merchants[0].food_items).toHaveLength(2);
      expect(
        result.merchants[0].food_items.find((item) => item.id === 'item-1'),
      ).toBeDefined();
      expect(
        result.merchants[0].food_items.find((item) => item.id === 'item-2'),
      ).toBeDefined();
      expect(
        result.merchants[0].food_items.find((item) => item.id === 'item-3'),
      ).toBeUndefined();
    });

    it('should include only available food items', async () => {
      const mockMerchantsWithLimitedItems = [
        {
          ...mockMerchants[0],
          food_items: [mockFoodItems[0]], // Only one item available
        },
      ];

      mockTableRepository.findOne.mockResolvedValue(mockTable);
      mockMerchantRepository.find.mockResolvedValue(
        mockMerchantsWithLimitedItems,
      );

      const result = await service.getMerchantsByQR(qrCode);

      // Should only include the available item
      expect(result.merchants[0].food_items).toHaveLength(1);
      expect(result.merchants[0].food_items[0].id).toBe('item-1');
      expect(result.merchants[0].food_items[0].tag).toBe(FoodTag.FOOD);
    });
  });
});
