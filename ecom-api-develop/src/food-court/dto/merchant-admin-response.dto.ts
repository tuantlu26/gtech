import { ApiProperty } from '@nestjs/swagger';
import { Merchant } from '../entities/merchant.entity';

export class MerchantAdminListResponseDto {
  @ApiProperty({
    type: [Merchant],
    description: 'List of merchants',
  })
  merchants: Merchant[];

  @ApiProperty({
    example: 25,
    description: 'Total number of merchants',
  })
  total: number;

  @ApiProperty({
    example: 1,
    description: 'Current page number',
  })
  page: number;

  @ApiProperty({
    example: 10,
    description: 'Number of items per page',
  })
  limit: number;

  @ApiProperty({
    example: 3,
    description: 'Total number of pages',
  })
  pages: number;
}

export class MerchantStatisticsDto {
  @ApiProperty({
    example: 25,
    description: 'Total number of merchants',
  })
  total: number;

  @ApiProperty({
    example: 22,
    description: 'Number of active merchants',
  })
  active: number;

  @ApiProperty({
    example: 3,
    description: 'Number of inactive merchants',
  })
  inactive: number;

  @ApiProperty({
    example: 150,
    description: 'Total number of food items across all merchants',
  })
  total_food_items: number;

  @ApiProperty({
    example: 45,
    description: 'Total number of orders from all merchants today',
  })
  orders_today: number;

  @ApiProperty({
    example: 12500000,
    description: 'Total revenue from all merchants today in VND',
  })
  revenue_today: number;

  @ApiProperty({
    example: {
      'Pho Saigon': 120,
      'Banh Mi Express': 85,
      'Fresh Juice Bar': 95,
    },
    description: 'Number of orders per merchant this month',
  })
  orders_by_merchant_this_month: Record<string, number>;
}
