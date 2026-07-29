import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsEnum,
  Min,
  Max,
  Length,
} from 'class-validator';
import { FoodTag } from '../enums/food-tag.enum';

export class CreateFoodItemDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The merchant ID this food item belongs to',
  })
  @IsUUID()
  merchant_id: string;

  @ApiProperty({
    example: 'food',
    description: 'The tag categorizing this food item',
    enum: FoodTag,
  })
  @IsEnum(FoodTag)
  tag: FoodTag;

  @ApiProperty({
    example: 'Pho Bo',
    description: 'The name of the food item',
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiPropertyOptional({
    example: 'Traditional Vietnamese beef noodle soup',
    description: 'The description of the food item',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 85000,
    description: 'The price of the food item in VND',
  })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({
    example: 'https://example.com/images/pho-bo.jpg',
    description:
      'The image URL of the food item (deprecated, use image upload endpoints)',
  })
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the food item is available for ordering',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  is_available?: boolean = true;

  @ApiPropertyOptional({
    example: 15,
    description: 'Estimated preparation time in minutes',
    default: 15,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(300)
  preparation_time_minutes?: number = 15;

  @ApiPropertyOptional({
    example: 1,
    description: 'Display order for controlling item order in menu',
    default: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  display_order?: number = 0;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether the food item is highlighted in the menu',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  is_highlighted?: boolean = false;
}
