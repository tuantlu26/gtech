import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum DeliveryType {
  SELF_PICKUP = 'self_pickup',
  TABLE_DELIVERY = 'table_delivery',
}

export enum PaymentMethod {
  CARD = 'card',
  E_WALLET = 'e_wallet',
  CASH = 'cash',
}

export class CreateOrderItemDto {
  @ApiProperty({
    description: 'The ID of the food item',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  food_item_id: string;

  @ApiProperty({
    description: 'The quantity of the food item',
    example: 2,
  })
  quantity: number;

  @ApiProperty({
    description: 'Special instructions for this item',
    required: false,
  })
  @IsOptional()
  @IsString()
  special_instructions?: string;
}

export class CreateFoodOrderDto {
  @ApiProperty({
    description: 'The ID of the food court table',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  food_court_table_id?: string;

  @ApiProperty({
    description: 'The delivery type for the order',
    enum: DeliveryType,
  })
  @IsEnum(DeliveryType)
  delivery_type: DeliveryType;

  @ApiProperty({
    description: 'Special instructions for the entire order',
    required: false,
  })
  @IsOptional()
  @IsString()
  special_instructions?: string;

  @ApiProperty({
    description: 'The payment method for the order',
    enum: PaymentMethod,
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  payment_method?: PaymentMethod;

  @ApiProperty({
    description: 'Array of order items',
    type: [CreateOrderItemDto],
  })
  @IsArray()
  items: CreateOrderItemDto[];
}
