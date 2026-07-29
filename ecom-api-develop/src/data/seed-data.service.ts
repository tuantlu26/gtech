import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Place } from '../places/entities/place.entity';
import { FoodCourtTable } from '../food-court/entities/food-court-table.entity';
import { Merchant } from '../food-court/entities/merchant.entity';
import { FoodItem } from '../food-court/entities/food-item.entity';
import { Admin, AdminRole } from '../auth/entities/admin.entity';
import { FoodTag } from '../food-court/enums/food-tag.enum';
import { hashAdminPassword } from '../admin-management';
import * as placesData from './places.json';

@Injectable()
export class SeedDataService {
  private readonly logger = new Logger(SeedDataService.name);

  constructor(
    @InjectRepository(Place)
    private readonly placeRepository: Repository<Place>,
    @InjectRepository(FoodCourtTable)
    private readonly foodCourtTableRepository: Repository<FoodCourtTable>,
    @InjectRepository(Merchant)
    private readonly merchantRepository: Repository<Merchant>,
    @InjectRepository(FoodItem)
    private readonly foodItemRepository: Repository<FoodItem>,
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
  ) {}

  private readonly vietnameseFleetNames = [
    'Xe Khách Phương Trang',
    'Nhà xe Hoàng Long',
    'Xe Khách Thành Buởi',
    'Nhà xe Phúc Thuận Thảo',
    'Xe Khách Hà Linh',
    'Nhà xe Kiều Thi',
    'Xe Khách Thanh Phong',
    'Nhà xe Hoàng Trà',
    'Xe Khách Minh Tân',
    'Nhà xe Sao Việt',
    'Xe Khách Hạnh Café',
    'Nhà xe Kumho Samco',
    'Xe Khách Nam Long',
    'Nhà xe Liên Hưng',
    'Xe Khách Đức Hiền',
    'Nhà xe Saomai',
    'Xe Khách Quỳnh Vy',
    'Nhà xe Hoàng Gia',
    'Xe Khách Đại Nghĩa',
    'Nhà xe Lộc Phát',
  ];

  private readonly vietnameseBusModels = [
    { brand: 'Hyundai', model: 'Universe' },
    { brand: 'Hyundai', model: 'Aero Express' },
    { brand: 'Thaco', model: 'Mobihome' },
    { brand: 'Daewoo', model: 'FX120' },
    { brand: 'Mercedes-Benz', model: 'Travego' },
    { brand: 'King Long', model: 'XMQ6127' },
    { brand: 'Higer', model: 'KLQ6129Q' },
    { brand: 'Isuzu', model: 'Samco' },
    { brand: 'Scania', model: 'Touring' },
    { brand: 'Volvo', model: '9700' },
  ];

  private generateRandomPhone(): string {
    const prefixes = [
      '090',
      '091',
      '092',
      '093',
      '094',
      '095',
      '096',
      '097',
      '098',
      '099',
    ];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = Math.floor(Math.random() * 10000000)
      .toString()
      .padStart(7, '0');
    return prefix + number;
  }

  private getRandomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private getRandomPrice(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  async seedAllData(): Promise<void> {
    this.logger.log('Starting comprehensive database seeding...');

    try {
      // 0. Seed Admin Users (First priority)
      await this.seedAdminUsers();

      // 1. Seed Places
      await this.seedPlaces();

      // 2. Seed Food Court Data
      await this.seedFoodCourtData();

      this.logger.log('✅ Database seeding completed successfully!');
    } catch (error) {
      this.logger.error(`❌ Error during database seeding: ${error.message}`);
      throw error;
    }
  }

  async seedAdminUsers(): Promise<Admin[]> {
    this.logger.log('👨‍💼 Seeding admin users...');

    const existingCount = await this.adminRepository.count();
    if (existingCount > 0) {
      this.logger.log(
        `Admin users already exist (${existingCount} records). Skipping...`,
      );
      return await this.adminRepository.find();
    }

    const adminUsers: Partial<Admin>[] = [
      {
        email: 'admin@sieubooking.com',
        password: await hashAdminPassword('AdminPassword123!'),
        full_name: 'Super Administrator',
        role: AdminRole.SUPER_ADMIN,
        is_active: true,
      },
      {
        email: 'admin.support@sieubooking.com',
        password: await hashAdminPassword('SupportAdmin123!'),
        full_name: 'Support Manager',
        role: AdminRole.ADMIN,
        is_active: true,
      },
      {
        email: 'moderator@sieubooking.com',
        password: await hashAdminPassword('ModeratorPass123!'),
        full_name: 'Content Moderator',
        role: AdminRole.MODERATOR,
        is_active: true,
      },
    ];

    const savedAdmins = await this.adminRepository.save(adminUsers);
    this.logger.log(`✅ Seeded ${savedAdmins.length} admin users`);

    // Log credentials for development
    this.logger.log('📝 Admin credentials:');
    this.logger.log('  Super Admin: admin@sieubooking.com / AdminPassword123!');
    this.logger.log(
      '  Support Admin: admin.support@sieubooking.com / SupportAdmin123!',
    );
    this.logger.log(
      '  Moderator: moderator@sieubooking.com / ModeratorPass123!',
    );

    return savedAdmins;
  }

  private async seedPlaces(): Promise<Place[]> {
    this.logger.log('🌍 Seeding places...');

    const existingCount = await this.placeRepository.count();
    if (existingCount > 0) {
      this.logger.log(
        `Places already exist (${existingCount} records). Skipping...`,
      );
      return await this.placeRepository.find();
    }

    const places = placesData.map((place) => ({
      id: place.id,
      parentId: place.parentId,
      type: place.type,
      name: place.name,
      tags: place.tags,
      level: place.level,
      code: place.code,
    }));

    await this.placeRepository.save(places);
    this.logger.log(`✅ Seeded ${places.length} places`);

    return await this.placeRepository.find();
  }

  private async seedFoodCourtData(): Promise<void> {
    this.logger.log('🍽️ Seeding food court data...');

    // Seed Food Court Tables
    const existingTablesCount = await this.foodCourtTableRepository.count();
    if (existingTablesCount === 0) {
      const tables = [
        {
          table_number: 'T-001',
          qr_code: 'QR-T001-XYZ123',
          is_active: true,
        },
        {
          table_number: 'T-002',
          qr_code: 'QR-T002-ABC456',
          is_active: true,
        },
        {
          table_number: 'T-003',
          qr_code: 'QR-T003-DEF789',
          is_active: true,
        },
        {
          table_number: 'T-004',
          qr_code: 'QR-T004-GHI012',
          is_active: true,
        },
        {
          table_number: 'T-005',
          qr_code: 'QR-T005-JKL345',
          is_active: true,
        },
      ];

      await this.foodCourtTableRepository.save(tables);
      this.logger.log(`✅ Seeded ${tables.length} food court tables`);
    } else {
      this.logger.log(
        `Food court tables already exist (${existingTablesCount} records). Skipping...`,
      );
    }

    // Seed Merchants
    const existingMerchantsCount = await this.merchantRepository.count();
    let savedMerchants = [];
    if (existingMerchantsCount === 0) {
      const merchants = [
        {
          name: 'Pho Saigon',
          description: 'Authentic Vietnamese noodle soup',
          logo_url: 'https://example.com/logos/pho-saigon.png',
          contact_phone: '+84901234567',
          contact_email: 'contact@phosaigon.com',
          operating_hours_start: '08:00:00',
          operating_hours_end: '22:00:00',
          is_active: true,
          display_order: 1,
        },
        {
          name: 'Banh Mi Express',
          description: 'Fresh Vietnamese sandwiches',
          logo_url: 'https://example.com/logos/banh-mi-express.png',
          contact_phone: '+84901234568',
          contact_email: 'contact@banhmiexpress.com',
          operating_hours_start: '07:00:00',
          operating_hours_end: '20:00:00',
          is_active: true,
          display_order: 2,
        },
        {
          name: 'Fresh Juice Bar',
          description: 'Natural fruit juices and smoothies',
          logo_url: 'https://example.com/logos/fresh-juice-bar.png',
          contact_phone: '+84901234569',
          contact_email: 'contact@freshjuicebar.com',
          operating_hours_start: '06:00:00',
          operating_hours_end: '23:00:00',
          is_active: true,
          display_order: 3,
        },
      ];

      savedMerchants = await this.merchantRepository.save(merchants);
      this.logger.log(`✅ Seeded ${savedMerchants.length} merchants`);
    } else {
      this.logger.log(
        `Merchants already exist (${existingMerchantsCount} records). Skipping...`,
      );
      savedMerchants = await this.merchantRepository.find();
    }

    // Seed Food Items with Tags
    const existingFoodItemsCount = await this.foodItemRepository.count();
    if (existingFoodItemsCount === 0) {
      const foodItems = [
        // Pho Saigon items
        {
          merchant_id: savedMerchants[0].id,
          tag: FoodTag.FOOD,
          name: 'Pho Bo',
          description: 'Traditional Vietnamese beef noodle soup',
          price: 85000,
          image_url: 'https://example.com/images/pho-bo.jpg',
          is_available: true,
          preparation_time_minutes: 15,
          display_order: 1,
        },
        {
          merchant_id: savedMerchants[0].id,
          tag: FoodTag.FOOD,
          name: 'Pho Ga',
          description: 'Vietnamese chicken noodle soup',
          price: 80000,
          image_url: 'https://example.com/images/pho-ga.jpg',
          is_available: true,
          preparation_time_minutes: 12,
          display_order: 2,
        },
        {
          merchant_id: savedMerchants[0].id,
          tag: FoodTag.TOPPINGS,
          name: 'Extra Beef',
          description: 'Additional beef for your pho',
          price: 15000,
          image_url: 'https://example.com/images/extra-beef.jpg',
          is_available: true,
          preparation_time_minutes: 2,
          display_order: 1,
        },
        // Banh Mi Express items
        {
          merchant_id: savedMerchants[1].id,
          tag: FoodTag.FOOD,
          name: 'Banh Mi Thit Nuong',
          description: 'Grilled pork Vietnamese sandwich',
          price: 45000,
          image_url: 'https://example.com/images/banh-mi-thit-nuong.jpg',
          is_available: true,
          preparation_time_minutes: 8,
          display_order: 1,
        },
        {
          merchant_id: savedMerchants[1].id,
          tag: FoodTag.FOOD,
          name: 'Spring Rolls',
          description: 'Fresh Vietnamese spring rolls',
          price: 35000,
          image_url: 'https://example.com/images/spring-rolls.jpg',
          is_available: true,
          preparation_time_minutes: 5,
          display_order: 2,
        },
        {
          merchant_id: savedMerchants[1].id,
          tag: FoodTag.TOPPINGS,
          name: 'Extra Vegetables',
          description: 'Additional fresh vegetables for your banh mi',
          price: 8000,
          image_url: 'https://example.com/images/extra-vegetables.jpg',
          is_available: true,
          preparation_time_minutes: 1,
          display_order: 1,
        },
        // Fresh Juice Bar items
        {
          merchant_id: savedMerchants[2].id,
          tag: FoodTag.DRINK,
          name: 'Mango Smoothie',
          description: 'Fresh mango smoothie with yogurt',
          price: 25000,
          image_url: 'https://example.com/images/mango-smoothie.jpg',
          is_available: true,
          preparation_time_minutes: 3,
          display_order: 1,
        },
        {
          merchant_id: savedMerchants[2].id,
          tag: FoodTag.DRINK,
          name: 'Vietnamese Iced Coffee',
          description: 'Traditional Vietnamese coffee with condensed milk',
          price: 20000,
          image_url: 'https://example.com/images/vietnamese-iced-coffee.jpg',
          is_available: true,
          preparation_time_minutes: 5,
          display_order: 2,
        },
        {
          merchant_id: savedMerchants[2].id,
          tag: FoodTag.DRINK,
          name: 'Fresh Orange Juice',
          description: 'Freshly squeezed orange juice',
          price: 22000,
          image_url: 'https://example.com/images/fresh-orange-juice.jpg',
          is_available: true,
          preparation_time_minutes: 3,
          display_order: 3,
        },
        {
          merchant_id: savedMerchants[2].id,
          tag: FoodTag.TOPPINGS,
          name: 'Whipped Cream',
          description: 'Extra whipped cream for your drink',
          price: 5000,
          image_url: 'https://example.com/images/whipped-cream.jpg',
          is_available: true,
          preparation_time_minutes: 1,
          display_order: 1,
        },
      ];

      await this.foodItemRepository.save(foodItems);
      this.logger.log(`✅ Seeded ${foodItems.length} food items with tags`);
    } else {
      this.logger.log(
        `Food items already exist (${existingFoodItemsCount} records). Skipping...`,
      );
    }

    this.logger.log('✅ Food court data seeding completed!');
  }

  async clearAllData(): Promise<void> {
    this.logger.log('🗑️ Clearing all data...');

    // Clear in reverse dependency order
    await this.placeRepository.delete({});
    await this.foodItemRepository.delete({});
    await this.merchantRepository.delete({});
    await this.foodCourtTableRepository.delete({});

    this.logger.log('✅ All data cleared successfully!');
  }

  async clearDropoffsAndTickets(): Promise<void> {
    this.logger.log('🗑️ Bus functionality moved to transport service');
    this.logger.log('✅ No bus-related data to clear in this service');
  }

  async clearAdminData(): Promise<void> {
    this.logger.log('🗑️ Clearing admin data...');
    await this.adminRepository.delete({});
    this.logger.log('✅ Admin data cleared');
  }

  async getDataCounts(): Promise<{ [key: string]: number }> {
    return {
      admins: await this.adminRepository.count(),
      places: await this.placeRepository.count(),
      food_tables: await this.foodCourtTableRepository.count(),
      merchants: await this.merchantRepository.count(),
      food_items: await this.foodItemRepository.count(),
    };
  }
}
