import { ApiProperty } from '@nestjs/swagger';
import {
  DeliveryType,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
} from '../entities/food-order.entity';
import { UploadedImage } from '../../shared/services/file.service';
import { FoodTag } from '../enums/food-tag.enum';

export class FoodItemDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food item',
  })
  id: string;

  @ApiProperty({
    example: 'Pho Bo',
    description: 'The name of the food item',
  })
  name: string;

  @ApiProperty({
    example: 'Traditional Vietnamese beef noodle soup',
    description: 'The description of the food item',
    required: false,
  })
  description?: string;

  @ApiProperty({
    example: 85000,
    description: 'The price of the food item in VND',
  })
  price: number;

  @ApiProperty({
    description: 'Array of uploaded images with different sizes',
    type: 'array',
    required: false,
  })
  images?: UploadedImage[];

  @ApiProperty({
    example: 15,
    description: 'Estimated preparation time in minutes',
  })
  preparation_time_minutes: number;

  @ApiProperty({
    example: 'food',
    enum: FoodTag,
    description: 'The tag categorizing this food item',
  })
  tag: FoodTag;
}

export class MerchantDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant',
  })
  id: string;

  @ApiProperty({
    example: 'Delicious Food Co.',
    description: 'The name of the merchant',
  })
  name: string;

  @ApiProperty({
    example: 'Authentic Vietnamese cuisine with fresh ingredients',
    description: 'The description of the merchant',
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Cover image for the merchant with different sizes',
    required: false,
  })
  cover_image?: UploadedImage;

  @ApiProperty({
    description: 'Logo image for the merchant with different sizes',
    required: false,
  })
  logo_image?: UploadedImage;

  @ApiProperty({
    example: '+84901234567',
    description: 'The contact phone number of the merchant',
    required: false,
  })
  contact_phone?: string;

  @ApiProperty({
    example: 'merchant@example.com',
    description: 'The contact email of the merchant',
    required: false,
  })
  contact_email?: string;

  @ApiProperty({
    example: '08:00:00',
    description: 'Operating hours start time',
    required: false,
  })
  operating_hours_start?: string;

  @ApiProperty({
    example: '22:00:00',
    description: 'Operating hours end time',
    required: false,
  })
  operating_hours_end?: string;
}

export class OrderItemDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the order item',
  })
  id: string;

  @ApiProperty({
    example: 2,
    description: 'The quantity of this food item ordered',
  })
  quantity: number;

  @ApiProperty({
    example: 85000,
    description: 'The unit price of the food item in VND',
  })
  unit_price: number;

  @ApiProperty({
    example: 170000,
    description: 'The total price for this order item',
  })
  total_price: number;

  @ApiProperty({
    example: 'Extra vegetables, no cilantro',
    description: 'Special instructions for this specific item',
    required: false,
  })
  special_instructions?: string;

  @ApiProperty({
    type: () => FoodItemDetailDto,
    description: 'Food item details',
  })
  food_item: FoodItemDetailDto;
}

export class MerchantOrderDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant order',
  })
  id: string;

  @ApiProperty({
    example: 'M-123e4567-0001',
    description: 'The merchant-specific order number',
  })
  merchant_order_number: string;

  @ApiProperty({
    example: 125000,
    description: 'The subtotal amount for this merchant in VND',
  })
  subtotal_amount: number;

  @ApiProperty({
    example: 'pending',
    enum: OrderStatus,
    description: 'The current status of the merchant order',
  })
  status: OrderStatus;

  @ApiProperty({
    example: '2024-01-01T10:30:00Z',
    description: 'Estimated time when this merchant order will be ready',
    required: false,
  })
  estimated_ready_at?: Date;

  @ApiProperty({
    example: '2024-01-01T10:35:00Z',
    description: 'When this merchant order was ready',
    required: false,
  })
  ready_at?: Date;

  @ApiProperty({
    type: () => MerchantDetailDto,
    description: 'Merchant details',
  })
  merchant: MerchantDetailDto;

  @ApiProperty({
    type: [OrderItemDetailDto],
    description: 'Order items in this merchant order',
  })
  order_items: OrderItemDetailDto[];
}

export class FoodCourtTableDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the table',
  })
  id: string;

  @ApiProperty({
    example: 'T-001',
    description: 'The table number',
  })
  table_number: string;
}

export class OrderDetailDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food order',
  })
  id: string;

  @ApiProperty({
    example: 'FC-20240101-0001',
    description: 'The unique order number',
  })
  order_number: string;

  @ApiProperty({
    example: 'table_delivery',
    enum: DeliveryType,
    description: 'The delivery type for the order',
  })
  delivery_type: DeliveryType;

  @ApiProperty({
    example: 'Please make it less spicy',
    description: 'Special instructions for the order',
    required: false,
  })
  special_instructions?: string;

  @ApiProperty({
    example: 250000,
    description: 'The total amount of the order in VND',
  })
  total_amount: number;

  @ApiProperty({
    example: 'pending',
    enum: OrderStatus,
    description: 'The current status of the order',
  })
  status: OrderStatus;

  @ApiProperty({
    example: 'pending',
    enum: PaymentStatus,
    description: 'The payment status of the order',
  })
  payment_status: PaymentStatus;

  @ApiProperty({
    example: 'card',
    enum: PaymentMethod,
    description: 'The payment method used for the order',
    required: false,
  })
  payment_method?: PaymentMethod;

  @ApiProperty({
    example: '2024-01-01T10:00:00Z',
    description: 'When the order was placed',
  })
  ordered_at: Date;

  @ApiProperty({
    example: '2024-01-01T10:30:00Z',
    description: 'Estimated time when order will be ready',
    required: false,
  })
  estimated_ready_at?: Date;

  @ApiProperty({
    example: '2024-01-01T10:35:00Z',
    description: 'When the order was completed',
    required: false,
  })
  completed_at?: Date;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food order was created',
  })
  created_at: Date;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the food order was last updated',
  })
  updated_at: Date;

  @ApiProperty({
    type: () => FoodCourtTableDetailDto,
    description: 'Food court table details',
    required: false,
  })
  food_court_table?: FoodCourtTableDetailDto;

  @ApiProperty({
    type: [MerchantOrderDetailDto],
    description: 'Merchant orders associated with this food order',
  })
  merchant_orders: MerchantOrderDetailDto[];
}

export class OrderDetailsResponseDto {
  @ApiProperty({
    type: [OrderDetailDto],
    description: 'Array of order details',
  })
  orders: OrderDetailDto[];
}
