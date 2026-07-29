import { ApiProperty } from '@nestjs/swagger';
import { BusOrderResponseDto } from './bus-order-response.dto';

export class BusOrderAdminResponseDto {
  @ApiProperty({
    type: [BusOrderResponseDto],
    description: 'Array of bus orders',
  })
  orders: BusOrderResponseDto[];

  @ApiProperty({
    example: 150,
    description: 'Total number of orders',
  })
  total: number;

  @ApiProperty({
    example: 1,
    description: 'Current page number',
  })
  page: number;

  @ApiProperty({
    example: 20,
    description: 'Items per page',
  })
  limit: number;

  @ApiProperty({
    example: 8,
    description: 'Total number of pages',
  })
  totalPages: number;
}

export class BusOrderStatsDto {
  @ApiProperty({
    example: 1250,
    description: 'Total number of orders',
  })
  total_orders: number;

  @ApiProperty({
    example: 320,
    description: 'Number of pending orders',
  })
  pending_orders: number;

  @ApiProperty({
    example: 850,
    description: 'Number of confirmed orders',
  })
  confirmed_orders: number;

  @ApiProperty({
    example: 50,
    description: 'Number of cancelled orders',
  })
  cancelled_orders: number;

  @ApiProperty({
    example: 30,
    description: 'Number of completed orders',
  })
  completed_orders: number;

  @ApiProperty({
    example: 125000000,
    description: 'Total revenue in VND',
  })
  total_revenue: number;

  @ApiProperty({
    example: 75000000,
    description: 'Confirmed revenue in VND',
  })
  confirmed_revenue: number;

  @ApiProperty({
    example: 25000000,
    description: 'Pending revenue in VND',
  })
  pending_revenue: number;
}
