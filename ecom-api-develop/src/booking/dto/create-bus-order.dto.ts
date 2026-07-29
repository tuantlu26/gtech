import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNotEmpty,
  IsDateString,
  IsInt,
  Min,
  IsEnum,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PaymentMethodType {
  QR_CODE = 'QR_Code',
  CASH = 'Cash',
}

export class CreateTicketDto {
  @ApiProperty({
    example: 'd503bdef-570a-4cf0-99da-70aaa9d74224',
    description: 'Bus schedule ID from transport service',
  })
  @IsString()
  @IsNotEmpty()
  bus_schedule_id: string;

  @ApiProperty({
    example: '64789577-4bf6-46c4-8a4c-cf249a259d79',
    description: 'Dropoff location ID from transport service',
  })
  @IsString()
  @IsNotEmpty()
  dropoff_id: string;

  @ApiProperty({
    example: '2025-07-04',
    description: 'Departure date in YYYY-MM-DD format',
  })
  @IsDateString()
  departure_date: string;

  @ApiProperty({
    example: 1,
    description: 'Number of tickets',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity: number;

  id: string;
}

export class CreateBusOrderDto {
  @ApiProperty({
    example: 'Cash',
    enum: PaymentMethodType,
    description: 'Payment method for the order',
    required: false,
  })
  @IsEnum(PaymentMethodType)
  @IsOptional()
  payment_method?: PaymentMethodType;

  @ApiProperty({
    example: 'Tuan Anh',
    description: 'Customer name',
  })
  @IsString()
  @IsNotEmpty()
  customer_name: string;

  @ApiProperty({
    example: '+84985507055',
    description: 'Customer phone number',
  })
  @IsString()
  @IsNotEmpty()
  customer_phone: string;

  @ApiProperty({
    example: 'customer@example.com',
    description: 'Customer email address',
    required: false,
  })
  @IsString()
  @IsOptional()
  customer_email?: string;

  @ApiProperty({
    example: 1,
    description: 'Departure place ID',
    required: false,
  })
  @IsInt()
  @IsPositive()
  @IsOptional()
  departure_place_id?: number;

  @ApiProperty({
    example: 2,
    description: 'Arrival place ID',
    required: false,
  })
  @IsInt()
  @IsPositive()
  @IsOptional()
  arrival_place_id?: number;

  @ApiProperty({
    example: '2024-12-30',
    description: 'Departure date for the bus order in YYYY-MM-DD format',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  departure_date?: string;

  @ApiProperty({
    type: [CreateTicketDto],
    description: 'Array of tickets to create',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTicketDto)
  tickets: CreateTicketDto[];
}
