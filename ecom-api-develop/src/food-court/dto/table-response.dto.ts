import { ApiProperty } from '@nestjs/swagger';

export class TableResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the table',
  })
  id: string;

  @ApiProperty({
    example: 'T-001',
    description: 'The table number displayed to customers',
  })
  table_number: string;

  @ApiProperty({
    example: 'QR-T001-XYZ123',
    description: 'The unique QR code identifier for the table',
  })
  qr_code: string;

  @ApiProperty({
    example: true,
    description: 'Whether the table is active for ordering',
  })
  is_active: boolean;

  @ApiProperty({
    example: 'https://api.example.com/merchants?qr=QR-T001-XYZ123',
    description: 'The complete QR link URL for the table',
  })
  qr_link: string;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the table was created',
  })
  created_at: Date;

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the table was last updated',
  })
  updated_at: Date;
}
