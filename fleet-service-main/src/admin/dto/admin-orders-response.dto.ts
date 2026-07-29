import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus, PaymentMethod } from '../../order/entities/order.entity';
import {
  TicketStatus,
  SaleChannel,
} from '../../ticket/entities/fleet-ticket.entity';
import { BusType } from '../../bus/entities/bus.entity';
import { ScheduleStatus } from '../../bus-schedule/entities/bus-schedule.entity';

export class AdminPlaceDto {
  @ApiProperty({ description: 'Place ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Place name', example: 'Hà Nội' })
  name: string;

  @ApiProperty({ description: 'Place type', example: 'province' })
  type: string;

  @ApiProperty({ description: 'Place code', example: 'HN' })
  code: string;

  @ApiProperty({ description: 'Place level', example: 1 })
  level: number;
}

export class AdminFleetDto {
  @ApiProperty({
    description: 'Fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Fleet name',
    example: 'Xe Khách Phong Phú',
  })
  name: string;

  @ApiProperty({
    description: 'Fleet phone number',
    example: '+84901234567',
  })
  phone_number: string;

  @ApiProperty({
    description: 'Fleet address',
    example: '123 Nguyễn Văn Cừ, Q.5, TP.HCM',
  })
  address: string;

  @ApiProperty({ description: 'Whether fleet is active', example: true })
  is_active: boolean;
}

export class AdminBusDto {
  @ApiProperty({
    description: 'Bus ID',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  id: string;

  @ApiProperty({ description: 'Bus license plate', example: '51F-123.45' })
  license_plate: string;

  @ApiProperty({ description: 'Bus brand', example: 'Hyundai' })
  brand: string;

  @ApiProperty({ description: 'Bus model', example: 'County' })
  model: string;

  @ApiProperty({
    description: 'Bus type',
    enum: BusType,
    example: BusType.CHAIR,
  })
  bus_type: BusType;

  @ApiProperty({ description: 'Number of seats', example: 45 })
  seats: number;

  @ApiPropertyOptional({
    description: 'Bus description',
    example: 'Air-conditioned bus with WiFi',
  })
  description?: string;

  @ApiProperty({ description: 'Whether bus is active', example: true })
  is_active: boolean;

  @ApiProperty({ description: 'Fleet information', type: AdminFleetDto })
  fleet: AdminFleetDto;
}

export class AdminBusScheduleDto {
  @ApiProperty({
    description: 'Schedule ID',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  id: string;

  @ApiProperty({ description: 'Departure time', example: '08:00:00' })
  departure_time: string;

  @ApiPropertyOptional({ description: 'Arrival time', example: '12:00:00' })
  arrival_time?: string;

  @ApiPropertyOptional({
    description: 'Days of week',
    example: [1, 2, 3, 4, 5],
  })
  days_of_week?: number[];

  @ApiProperty({
    description: 'Schedule status',
    enum: ScheduleStatus,
    example: ScheduleStatus.ACTIVE,
  })
  status: ScheduleStatus;

  @ApiProperty({ description: 'Whether schedule is active', example: true })
  is_active: boolean;

  @ApiProperty({ description: 'Bus information', type: AdminBusDto })
  bus: AdminBusDto;

  @ApiProperty({
    description: 'Departure place information',
    type: AdminPlaceDto,
  })
  departure_place: AdminPlaceDto;
}

export class AdminBusDropOffDto {
  @ApiProperty({
    description: 'Drop-off ID',
    example: 'abc123-def4-5678-9012-3456789abcde',
  })
  id: string;

  @ApiProperty({ description: 'Ticket price', example: 75000 })
  ticket_price: number;

  @ApiProperty({ description: 'Drop-off order', example: 1 })
  dropoff_order: number;

  @ApiProperty({ description: 'Duration in minutes', example: 90 })
  duration_minutes: number;

  @ApiProperty({ description: 'Whether drop-off is active', example: true })
  is_active: boolean;

  @ApiProperty({
    description: 'Arrival place information',
    type: AdminPlaceDto,
  })
  arrival_place: AdminPlaceDto;
}

export class AdminEmployeeDto {
  @ApiProperty({
    description: 'Employee ID',
    example: 'emp-123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ description: 'Employee full name', example: 'Nguyễn Văn A' })
  full_name: string;

  @ApiProperty({
    description: 'Employee email',
    example: 'nguyen.van.a@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'Employee phone number',
    example: '+84901234567',
  })
  phone_number: string;
}

export class AdminFleetTicketDto {
  @ApiProperty({
    description: 'Ticket ID',
    example: 'ticket-123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ description: 'Ticket number', example: 'TK20240320001' })
  ticket_number: string;

  @ApiProperty({ description: 'Departure date', example: '2024-03-21' })
  departure_date: Date;

  @ApiProperty({ description: 'Departure time', example: '08:00:00' })
  departure_time: string;

  @ApiProperty({ description: 'Ticket price', example: 75000 })
  price: number;

  @ApiProperty({ description: 'Customer name', example: 'Trần Thị B' })
  customer_name: string;

  @ApiProperty({ description: 'Customer phone', example: '+84987654321' })
  customer_phone: string;

  @ApiPropertyOptional({
    description: 'Customer email',
    example: 'tran.thi.b@example.com',
  })
  customer_email?: string;

  @ApiProperty({
    description: 'Ticket status',
    enum: TicketStatus,
    example: TicketStatus.ACTIVE,
  })
  status: TicketStatus;

  @ApiProperty({
    description: 'Sales channel',
    enum: SaleChannel,
    example: SaleChannel.ONLINE,
  })
  sale_channel: SaleChannel;

  @ApiPropertyOptional({ description: 'Ticket notes' })
  notes?: string;

  @ApiProperty({
    description: 'Created at',
    example: '2024-03-20T10:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Bus schedule information',
    type: AdminBusScheduleDto,
  })
  bus_schedule: AdminBusScheduleDto;

  @ApiProperty({
    description: 'Drop-off location information',
    type: AdminBusDropOffDto,
  })
  dropoff: AdminBusDropOffDto;

  @ApiPropertyOptional({
    description: 'Employee who issued this ticket',
    type: AdminEmployeeDto,
  })
  issued_by_employee?: AdminEmployeeDto;

  @ApiPropertyOptional({
    description: 'Fleet that issued this ticket',
    type: AdminFleetDto,
  })
  issued_by_fleet?: AdminFleetDto;
}

export class AdminOrderDto {
  @ApiProperty({
    description: 'Order ID',
    example: 'order-123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ description: 'Customer name', example: 'Lê Văn C' })
  customer_name: string;

  @ApiPropertyOptional({
    description: 'Customer phone',
    example: '+84912345678',
  })
  customer_phone?: string;

  @ApiPropertyOptional({
    description: 'Customer email',
    example: 'le.van.c@example.com',
  })
  customer_email?: string;

  @ApiProperty({ description: 'Total amount', example: 150000 })
  total_amount: number;

  @ApiProperty({
    description: 'Order status',
    enum: OrderStatus,
    example: OrderStatus.PAID,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Payment method',
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  payment_method: PaymentMethod;

  @ApiProperty({
    description: 'Created at',
    example: '2024-03-20T10:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Updated at',
    example: '2024-03-20T10:30:00.000Z',
  })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'External system that issued this order',
  })
  issued_by_system?: string;

  @ApiPropertyOptional({ description: 'External system name' })
  external_system_name?: string;

  @ApiProperty({
    description: 'Order tickets with complete bus information',
    type: [AdminFleetTicketDto],
  })
  tickets: AdminFleetTicketDto[];

  @ApiPropertyOptional({
    description: 'Employee who issued this order',
    type: AdminEmployeeDto,
  })
  issued_by_employee?: AdminEmployeeDto;

  @ApiPropertyOptional({
    description: 'Fleet that issued this order',
    type: AdminFleetDto,
  })
  issued_by_fleet?: AdminFleetDto;
}

export class AdminOrdersResponseDto {
  @ApiProperty({
    description: 'List of orders with complete bus data',
    type: [AdminOrderDto],
  })
  orders: AdminOrderDto[];

  @ApiProperty({ description: 'Total number of orders', example: 25 })
  total: number;

  @ApiProperty({
    description: 'Timestamp of the response',
    example: '2024-03-20T10:00:00.000Z',
  })
  timestamp: string;
}
