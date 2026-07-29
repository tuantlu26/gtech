import { ApiProperty } from '@nestjs/swagger';
import {
  BusOrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../entities/bus-order.entity';
import { TicketStatus } from '../entities/bus-ticket.entity';

export class PlaceResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Place ID',
  })
  id: number;

  @ApiProperty({
    example: 'Hà Nội',
    description: 'Place name',
  })
  name: string;

  @ApiProperty({
    example: 'HANOI',
    description: 'Place code',
  })
  code: string;

  @ApiProperty({
    example: '1',
    description: 'Place type',
  })
  type: string;

  @ApiProperty({
    example: 2,
    description: 'Place level',
  })
  level: number;
}

export class BusTicketResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the ticket',
  })
  id: string;

  @ApiProperty({
    example: 'TKT-20241230-0001',
    description: 'The unique ticket number',
  })
  ticket_number: string;

  @ApiProperty({
    example: 'EXT-TKT-12345',
    description: 'External system ticket ID',
  })
  external_ticket_id?: string;

  @ApiProperty({
    example: 'schedule-uuid-here',
    description: 'Bus schedule ID from external system',
  })
  bus_schedule_id: string;

  @ApiProperty({
    example: 'dropoff-uuid-here',
    description: 'Dropoff location ID from external system',
  })
  dropoff_id: string;

  @ApiProperty({
    example: '2024-12-30',
    description: 'Departure date',
  })
  departure_date: string;

  @ApiProperty({
    example: 1,
    description: 'Number of seats/quantity',
  })
  quantity: number;

  @ApiProperty({
    example: 125000,
    description: 'Price per ticket in VND',
  })
  price: number;

  @ApiProperty({
    example: 'active',
    enum: TicketStatus,
    description: 'Current status of the ticket',
  })
  status: TicketStatus;

  @ApiProperty({
    example: 'One Way',
    description: 'Type of ticket',
  })
  ticket_type?: string;

  @ApiProperty({
    example: 'Hà Nội Central Station',
    description: 'Departure location name',
  })
  departure_location?: string;

  @ApiProperty({
    example: 'Ninh Bình Bus Station',
    description: 'Arrival location name',
  })
  arrival_location?: string;

  @ApiProperty({
    example: '08:00:00',
    description: 'Departure time',
  })
  departure_time?: string;

  @ApiProperty({
    example: '10:30:00',
    description: 'Arrival time',
  })
  arrival_time?: string;

  @ApiProperty({
    example: 'A12',
    description: 'Seat number',
  })
  seat_number?: string;

  @ApiProperty({
    description: 'Complete external ticket response data',
    example: {
      id: 'EXT-TKT-12345',
      local_ticket_id: 'local-ticket-uuid',
      ticket_number: 'TKT-20241230-0001',
      bus_schedule_id: 'schedule-uuid',
      dropoff_id: 'dropoff-uuid',
      departure_date: '2024-12-30',
      quantity: 1,
      price: 125000,
      seat_number: 'A12',
      departure_location: 'Hà Nội Central Station',
      arrival_location: 'Ninh Bình Bus Station',
      departure_time: '08:00:00',
      arrival_time: '10:30:00',
      ticket_type: 'VIP Sleeper',
      confirmation_code: 'CONF-ABC123',
      barcode: '123456789012',
      qr_code: 'QR-CODE-DATA-HERE',
      gate_number: 'Gate 3',
      platform_number: 'Platform B',
      coach_number: 'Coach 001',
      boarding_time: '07:45:00',
      arrival_date: '2024-12-30',
      route_duration: 150,
      distance: 95,
      bus_info: {
        license_plate: '29A-12345',
        brand: 'Mercedes',
        model: 'Sprinter',
        type: 'VIP Sleeper',
        amenities: ['WiFi', 'AC', 'USB Charging', 'Blanket'],
      },
      operator_info: {
        name: 'Hoàng Long Bus Company',
        phone: '+84-24-1234567',
        email: 'info@hoanglong.com',
        logo: 'https://example.com/logo.png',
      },
      passenger_info: {
        name: 'Nguyễn Văn A',
        phone: '+84901234567',
        email: 'nguyenvana@example.com',
        id_number: '123456789',
        age: 30,
        gender: 'male',
      },
      policy_info: {
        cancellation_policy: 'Free cancellation up to 2 hours before departure',
        refund_policy: 'Full refund within 24 hours',
        change_policy: 'Changes allowed up to 4 hours before departure',
        baggage_policy: '15kg included, additional 5kg for extra fee',
      },
      additional_services: [
        {
          service_type: 'meal',
          service_name: 'Breakfast Box',
          service_price: 25000,
          service_description: 'Traditional Vietnamese breakfast',
        },
      ],
    },
  })
  external_ticket_data?: any;
}

export class BusOrderResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the bus order',
  })
  id: string;

  @ApiProperty({
    example: 'BO202412300001',
    description: 'The unique order number',
  })
  order_number: string;

  @ApiProperty({
    example: 'EXT-ORD-12345',
    description: 'External system order ID',
  })
  external_order_id?: string;

  @ApiProperty({
    example: 'John Doe',
    description: 'Customer name',
  })
  customer_name: string;

  @ApiProperty({
    example: '+84901234567',
    description: 'Customer phone number',
  })
  customer_phone: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Customer email address',
  })
  customer_email?: string;

  @ApiProperty({
    type: PlaceResponseDto,
    description: 'Departure place information',
    required: false,
  })
  departure_place?: PlaceResponseDto;

  @ApiProperty({
    type: PlaceResponseDto,
    description: 'Arrival place information',
    required: false,
  })
  arrival_place?: PlaceResponseDto;

  @ApiProperty({
    example: '2024-12-30',
    description: 'Departure date for the bus order',
    required: false,
  })
  departure_date?: string;

  @ApiProperty({
    example: 'Cash',
    enum: PaymentMethod,
    description: 'Payment method used for the order',
  })
  payment_method: PaymentMethod;

  @ApiProperty({
    example: 'pending',
    enum: PaymentStatus,
    description: 'Payment status of the order',
  })
  payment_status: PaymentStatus;

  @ApiProperty({
    example: 'pending',
    enum: BusOrderStatus,
    description: 'Current status of the order',
  })
  status: BusOrderStatus;

  @ApiProperty({
    example: 250000,
    description: 'Total amount of the order in VND',
  })
  total_amount: number;

  @ApiProperty({
    example: 'Please call before departure',
    description: 'Special notes or instructions',
  })
  notes?: string;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the bus order was created',
  })
  created_at: Date;

  @ApiProperty({ description: 'QR Code Info' })
  payment_response_data?: any;

  @ApiProperty({
    description: 'Complete external system response data',
    example: {
      id: 'EXT-ORD-12345',
      order_number: 'EXT-BO202412300001',
      status: 'confirmed',
      total_amount: 250000,
      customer_name: 'John Doe',
      customer_phone: '+84901234567',
      customer_email: 'john.doe@example.com',
      payment_method: 'cash',
      tickets: [
        {
          id: 'EXT-TKT-12345',
          local_ticket_id: 'local-ticket-uuid',
          ticket_number: 'TKT-20241230-0001',
          bus_schedule_id: 'schedule-uuid',
          dropoff_id: 'dropoff-uuid',
          departure_date: '2024-12-30',
          quantity: 1,
          price: 125000,
          seat_number: 'A12',
          departure_location: 'Hà Nội Central Station',
          arrival_location: 'Ninh Bình Bus Station',
          departure_time: '08:00:00',
          arrival_time: '10:30:00',
          ticket_type: 'VIP Sleeper',
        },
      ],
      created_at: '2024-12-30T08:00:00Z',
      customer_info: {},
      payment_info: {},
    },
  })
  external_response_data?: any;

  @ApiProperty({
    example: '2024-01-01T00:01:00Z',
    description: 'When the QR code expires',
    required: false,
  })
  qr_code_expires_at?: Date;

  @ApiProperty({
    example: 45,
    description: 'Remaining time in seconds until QR expires',
    required: false,
  })
  qr_remaining_time_seconds?: number;

  @ApiProperty({
    example: false,
    description: 'Whether the QR code has expired',
    required: false,
  })
  is_qr_expired?: boolean;

  @ApiProperty({
    example: 'RES-1234567890-ABC123',
    description: 'Reservation reference for fleet service tickets',
    required: false,
  })
  reservation_reference?: string;

  @ApiProperty({
    example: '2024-01-01T00:02:00Z',
    description: 'When the ticket reservation expires',
    required: false,
  })
  reservation_expires_at?: Date;

  @ApiProperty({
    type: [BusTicketResponseDto],
    description: 'Array of tickets in this order',
  })
  tickets: BusTicketResponseDto[];
}
