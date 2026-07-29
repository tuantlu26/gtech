import { DataSource } from 'typeorm';
import { FoodCourtTable } from '../entities/food-court-table.entity';
import { Merchant } from '../entities/merchant.entity';
import { FoodItem } from '../entities/food-item.entity';
import { FoodTag } from '../enums/food-tag.enum';

export async function seedFoodCourtData(dataSource: DataSource) {
  const tableRepository = dataSource.getRepository(FoodCourtTable);
  const merchantRepository = dataSource.getRepository(Merchant);
  const foodItemRepository = dataSource.getRepository(FoodItem);

  // Seed Food Court Tables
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
      is_active: false, // Inactive table for testing
    },
  ];

  for (const tableData of tables) {
    const existingTable = await tableRepository.findOne({
      where: { qr_code: tableData.qr_code },
    });
    if (!existingTable) {
      await tableRepository.save(tableData);
    }
  }

  // Seed Merchants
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

  const savedMerchants = [];
  for (const merchantData of merchants) {
    const existingMerchant = await merchantRepository.findOne({
      where: { name: merchantData.name },
    });
    if (!existingMerchant) {
      const merchant = await merchantRepository.save(merchantData);
      savedMerchants.push(merchant);
    } else {
      savedMerchants.push(existingMerchant);
    }
  }

  // Seed Food Items with Tags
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
      is_highlighted: true,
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
      is_highlighted: false,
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
      is_highlighted: false,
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
      is_highlighted: true,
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
      is_highlighted: false,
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
      is_highlighted: false,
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
      is_highlighted: true,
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
      is_highlighted: false,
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
      is_highlighted: false,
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
      is_highlighted: false,
    },
  ];

  for (const foodItemData of foodItems) {
    const existingItem = await foodItemRepository.findOne({
      where: {
        name: foodItemData.name,
        merchant_id: foodItemData.merchant_id,
      },
    });
    if (!existingItem) {
      await foodItemRepository.save(foodItemData);
    }
  }

  console.log('Food court data seeded successfully with tags!');
}
