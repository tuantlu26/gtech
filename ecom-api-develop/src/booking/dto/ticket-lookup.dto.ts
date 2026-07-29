import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class TicketLookupDto {
  @ApiProperty({
    example: '+84985507055',
    description:
      'Customer phone number (supports multiple formats: +84985507055, 0985507055, 84985507055 - automatically normalized to E164)',
  })
  @IsString()
  @IsNotEmpty()
  phone_number: string;

  @ApiProperty({
    example: 'TKT-20250718-0001',
    description: 'Ticket number to lookup',
  })
  @IsString()
  @IsNotEmpty()
  ticket_number: string;
}
