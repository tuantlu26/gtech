import { ApiProperty } from '@nestjs/swagger';

export class PlaceDto {
  @ApiProperty({
    description: 'The unique identifier of the place',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description:
      'The ID of the parent place (e.g., province ID for a district)',
    example: 11925,
    nullable: true,
  })
  parentId: number | null;

  @ApiProperty({
    description: 'The type of the place (e.g., 1 for province, 2 for district)',
    example: '1',
  })
  type: string;

  @ApiProperty({
    description: 'The name of the place',
    example: 'An Giang',
  })
  name: string;

  @ApiProperty({
    description: 'Tags associated with the place for searching',
    example: 'An Giang',
  })
  tags: string;

  @ApiProperty({
    description: 'The administrative level of the place',
    example: 2,
  })
  level: number;

  @ApiProperty({
    description: 'A code for the place',
    example: 'ANGIANG',
  })
  code: string;
}
