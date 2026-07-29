import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderType, OrderStatus, PaymentStatus } from './order-query.dto';

/**
 * Base unified order structure for admin view
 * Normalizes both bus orders and food orders into a common format
 */
export class UnifiedOrderDto {
  @ApiProperty({
    description: 'Unique order identifier',
    example: 'BO202412300001',
  })
  id: string;

  @ApiProperty({
    description: 'Human-readable order number',
    example: 'BO202412300001',
  })
  order_number: string;

  @ApiProperty({
    description: 'Type of order',
    enum: OrderType,
    example: OrderType.BUS,
  })
  type: OrderType;

  @ApiProperty({
    description: 'Current order status',
    enum: OrderStatus,
    example: OrderStatus.CONFIRMED,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Payment status',
    enum: PaymentStatus,
    example: PaymentStatus.PAID,
  })
  payment_status: PaymentStatus;

  @ApiProperty({
    description: 'Customer name',
    example: 'John Doe',
  })
  customer_name: string;

  @ApiProperty({
    description: 'Customer phone number',
    example: '+84901234567',
  })
  customer_phone: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'john@example.com',
  })
  customer_email?: string;

  @ApiProperty({
    description: 'Total order amount',
    example: 150000,
  })
  total_amount: number;

  @ApiProperty({
    description: 'Payment method used',
    example: 'Credit Card',
  })
  payment_method: string;

  @ApiProperty({
    description: 'Order creation timestamp',
    example: '2024-12-30T10:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-12-30T10:05:00.000Z',
  })
  updated_at: Date;

  // Type-specific details
  @ApiPropertyOptional({
    description: 'Bus-specific details (only for bus orders)',
    type: 'object',
    properties: {
      departure_date: { type: 'string', example: '2024-12-30' },
      departure_location: { type: 'string', example: 'Hanoi' },
      arrival_location: { type: 'string', example: 'Ho Chi Minh City' },
      bus_plate_number: { type: 'string', example: '29A-12345' },
      ticket_count: { type: 'number', example: 2 },
    },
  })
  bus_details?: {
    departure_date: string;
    departure_location: string;
    arrival_location: string;
    bus_plate_number: string;
    ticket_count: number;
  };

  @ApiPropertyOptional({
    description: 'Food court specific details (only for food orders)',
    type: 'object',
    properties: {
      table_number: { type: 'string', example: 'T01' },
      delivery_type: { type: 'string', example: 'table_delivery' },
      merchant_count: { type: 'number', example: 2 },
      item_count: { type: 'number', example: 5 },
    },
  })
  food_details?: {
    table_number: string;
    delivery_type: string;
    merchant_count: number;
    item_count: number;
  };
}

/**
 * Paginated response for unified orders
 */
export class UnifiedOrderListResponseDto {
  @ApiProperty({
    description: 'Array of unified orders',
    type: [UnifiedOrderDto],
  })
  orders: UnifiedOrderDto[];

  @ApiProperty({
    description: 'Total number of orders matching the filter',
    example: 250,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 25,
  })
  total_pages: number;

  @ApiProperty({
    description: 'Whether there are more pages',
    example: true,
  })
  has_next_page: boolean;

  @ApiProperty({
    description: 'Whether there are previous pages',
    example: false,
  })
  has_prev_page: boolean;
}

/**
 * Order statistics for admin dashboard
 */
export class OrderStatisticsDto {
  @ApiProperty({
    description: 'Total number of orders',
    example: 1250,
  })
  total: number;

  @ApiProperty({
    description: 'Orders count by status',
    type: 'object',
    properties: {
      pending: { type: 'number', example: 45 },
      confirmed: { type: 'number', example: 890 },
      cancelled: { type: 'number', example: 125 },
      completed: { type: 'number', example: 180 },
      failed: { type: 'number', example: 10 },
    },
  })
  by_status: {
    pending: number;
    confirmed: number;
    cancelled: number;
    completed: number;
    failed: number;
  };

  @ApiProperty({
    description: 'Orders count by payment status',
    type: 'object',
    properties: {
      pending: { type: 'number', example: 45 },
      paid: { type: 'number', example: 1150 },
      failed: { type: 'number', example: 35 },
      refunded: { type: 'number', example: 20 },
    },
  })
  by_payment_status: {
    pending: number;
    paid: number;
    failed: number;
    refunded: number;
  };

  @ApiProperty({
    description: 'Orders count by type',
    type: 'object',
    properties: {
      bus: { type: 'number', example: 980 },
      food: { type: 'number', example: 270 },
    },
  })
  by_type: {
    bus: number;
    food: number;
  };

  @ApiProperty({
    description: 'Total revenue from all orders',
    example: 125000000,
  })
  total_revenue: number;

  @ApiProperty({
    description: 'Average order value',
    example: 100000,
  })
  avg_order_value: number;

  @ApiProperty({
    description: 'Number of orders today',
    example: 23,
  })
  orders_today: number;

  @ApiProperty({
    description: 'Number of orders this week',
    example: 156,
  })
  orders_this_week: number;

  @ApiProperty({
    description: 'Number of orders this month',
    example: 678,
  })
  orders_this_month: number;
}

/**
 * Detailed order information for admin view
 * Includes comprehensive details for both bus and food orders
 */
export class UnifiedOrderDetailDto {
  @ApiProperty({
    description: 'Unique order identifier',
    example: '6b12aee3-dccf-4ba1-b839-ab0152333dac',
  })
  id: string;

  @ApiProperty({
    description: 'Human-readable order number',
    example: 'BO202412300001',
  })
  order_number: string;

  @ApiProperty({
    description: 'Type of order',
    enum: OrderType,
    example: OrderType.BUS,
  })
  type: OrderType;

  @ApiProperty({
    description: 'Current order status',
    enum: OrderStatus,
    example: OrderStatus.CONFIRMED,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Payment status',
    enum: PaymentStatus,
    example: PaymentStatus.PAID,
  })
  payment_status: PaymentStatus;

  @ApiProperty({
    description: 'Customer name',
    example: 'John Doe',
  })
  customer_name: string;

  @ApiProperty({
    description: 'Customer phone number',
    example: '+84901234567',
  })
  customer_phone: string;

  @ApiPropertyOptional({
    description: 'Customer email address',
    example: 'john@example.com',
  })
  customer_email?: string;

  @ApiProperty({
    description: 'Total order amount',
    example: 150000,
  })
  total_amount: number;

  @ApiProperty({
    description: 'Payment method used',
    example: 'Credit Card',
  })
  payment_method: string;

  @ApiPropertyOptional({
    description: 'Special notes or instructions',
    example: 'Please call before departure',
  })
  notes?: string;

  @ApiProperty({
    description: 'Order creation timestamp',
    example: '2024-12-30T10:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-12-30T10:05:00.000Z',
  })
  updated_at: Date;

  // Raw order data
  @ApiProperty({
    description: 'Complete raw order data from the original system',
    example: {},
  })
  raw_order_data: any;

  // Type-specific detailed information
  @ApiPropertyOptional({
    description: 'Bus-specific detailed information (only for bus orders)',
    type: 'object',
    additionalProperties: true,
  })
  bus_order_details?: any;

  @ApiPropertyOptional({
    description:
      'Food court specific detailed information (only for food orders)',
    type: 'object',
    additionalProperties: true,
  })
  food_order_details?: any;
}
