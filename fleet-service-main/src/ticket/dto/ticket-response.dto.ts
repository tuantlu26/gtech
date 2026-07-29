import { ApiProperty } from '@nestjs/swagger';
import { FleetTicket } from '../entities/fleet-ticket.entity';

export class TicketListResponseDto {
  @ApiProperty({
    description: 'Array of tickets',
    type: [FleetTicket],
  })
  tickets: FleetTicket[];

  @ApiProperty({
    description: 'Total number of tickets',
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 8,
  })
  totalPages: number;
}
