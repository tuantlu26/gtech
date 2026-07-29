import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID } from 'class-validator';

export class ReorderFoodItemImagesDto {
  @ApiProperty({
    description: 'Array of image IDs in the desired order',
    type: [String],
    example: [
      '123e4567-e89b-12d3-a456-426614174001',
      '123e4567-e89b-12d3-a456-426614174002',
      '123e4567-e89b-12d3-a456-426614174003',
    ],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  imageIds: string[];
}
