import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsDateString,
  IsUUID,
  IsEnum,
  IsString,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { SaleChannel } from '../../ticket/entities/fleet-ticket.entity';

export class OrderStatisticsQueryDto {
  @ApiPropertyOptional({
    description: 'Start date for the statistics (YYYY-MM-DD)',
    example: '2023-01-01',
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) =>
    value ? new Date(value).toISOString().split('T')[0] : undefined,
  )
  start_date?: string;

  @ApiPropertyOptional({
    description: 'End date for the statistics (YYYY-MM-DD)',
    example: '2023-01-31',
  })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) =>
    value ? new Date(value).toISOString().split('T')[0] : undefined,
  )
  end_date?: string;

  @ApiPropertyOptional({
    description:
      'Employee ID to filter statistics by (filters by order issuer)',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsOptional()
  @IsUUID()
  employee_id?: string;

  @ApiPropertyOptional({
    description:
      'Employee ID to filter by ticket issuer (filters by who issued the tickets)',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsOptional()
  @IsUUID()
  ticket_issuer_id?: string;

  @ApiPropertyOptional({
    description: 'Filter by sales channel (online or counter)',
    enum: SaleChannel,
    example: SaleChannel.ONLINE,
  })
  @IsOptional()
  @IsEnum(SaleChannel)
  sale_channel?: SaleChannel;

  @ApiPropertyOptional({
    description:
      'General search term (searches across ticket number, customer name, phone, and email within orders)',
    example: 'TKT-DHHNHU3',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
