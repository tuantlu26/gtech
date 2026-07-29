import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '../entities/order.entity';

export class EmployeeOrderStatistics {
  @ApiProperty({
    description: 'Employee ID',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  employee_id: string;

  @ApiProperty({
    description: 'Employee name',
    example: 'John Doe',
  })
  employee_name: string;

  @ApiProperty({
    description: 'Total number of tickets issued',
    example: 25,
  })
  total_tickets_issued: number;

  @ApiProperty({
    description: 'Total amount collected through QR code payment',
    example: 1500.75,
  })
  total_qr_amount: number;

  @ApiProperty({
    description: 'Total amount collected through cash payment',
    example: 850.25,
  })
  total_cash_amount: number;

  @ApiProperty({
    description: 'Total amount collected (QR + Cash)',
    example: 2351.0,
  })
  total_amount: number;
}

export class PaymentMethodSummary {
  @ApiProperty({
    description: 'Payment method',
    enum: PaymentMethod,
    example: PaymentMethod.CASH,
  })
  payment_method: PaymentMethod;

  @ApiProperty({
    description: 'Total amount for this payment method',
    example: 850.25,
  })
  total_amount: number;

  @ApiProperty({
    description: 'Number of orders with this payment method',
    example: 15,
  })
  order_count: number;
}

export class OrderStatisticsResponseDto {
  @ApiProperty({
    description: 'Statistics by employee',
    type: [EmployeeOrderStatistics],
    isArray: true,
  })
  by_employee: EmployeeOrderStatistics[];

  @ApiProperty({
    description: 'Summary by payment method',
    type: [PaymentMethodSummary],
    isArray: true,
  })
  by_payment_method: PaymentMethodSummary[];

  @ApiProperty({
    description: 'Total number of tickets issued in the period',
    example: 50,
  })
  total_tickets_issued: number;

  @ApiProperty({
    description: 'Total amount collected in the period',
    example: 4700.0,
  })
  total_amount: number;

  @ApiProperty({
    description: 'Date range of the statistics',
    example: '2023-01-01 to 2023-01-31',
  })
  date_range: string;
}
