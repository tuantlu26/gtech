import { ApiProperty } from '@nestjs/swagger';
import { IdentityClassification } from '../entities/identity-classification.entity';

export class IdentityClassificationResponseDto extends IdentityClassification {}

export class PaginatedIdentityClassificationResponseDto {
  @ApiProperty({
    description: 'Array of identity classifications',
    type: [IdentityClassificationResponseDto],
  })
  data: IdentityClassificationResponseDto[];

  @ApiProperty({
    description: 'Total number of records',
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 10,
  })
  totalPages: number;
}
