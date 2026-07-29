import { ApiProperty } from '@nestjs/swagger';
import { UploadedImage } from '../../shared/services/file.service';
import { FoodTag } from '../enums/food-tag.enum';

export class QrTableResponseDto {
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
}

export class QrFoodItemWithTagResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food item',
  })
  id: string;

  @ApiProperty({
    example: 'Pho Bo',
    description: 'The name of the food item',
  })
  name: string;

  @ApiProperty({
    example: 'Traditional Vietnamese beef noodle soup',
    description: 'The description of the food item',
  })
  description?: string;

  @ApiProperty({
    example: 85000,
    description: 'The price of the food item in VND',
  })
  price: number;

  @ApiProperty({
    example: 'https://example.com/images/pho-bo.jpg',
    description: 'The image URL of the food item (deprecated)',
  })
  image_url?: string;

  @ApiProperty({
    description: 'Array of uploaded images with different sizes',
    type: 'array',
    nullable: true,
  })
  images: UploadedImage[] | null;

  @ApiProperty({
    example: true,
    description: 'Whether the food item is available for ordering',
  })
  is_available: boolean;

  @ApiProperty({
    example: 15,
    description: 'Estimated preparation time in minutes',
  })
  preparation_time_minutes: number;

  @ApiProperty({
    example: 1,
    description: 'Display order for controlling item order in menu',
  })
  display_order: number;

  @ApiProperty({
    example: false,
    description: 'Whether the food item is highlighted in the menu',
  })
  is_highlighted: boolean;

  @ApiProperty({
    enum: FoodTag,
    example: FoodTag.FOOD,
    description: 'The tag/category of the food item',
  })
  tag: FoodTag;

  @ApiProperty({
    example: 'Food & Meals',
    description: 'The display name of the tag',
  })
  tag_name: string;

  @ApiProperty({
    example: '#FF5722',
    description: 'The color code associated with the tag',
  })
  tag_color: string;

  @ApiProperty({
    example: '🍽️',
    description: 'The icon associated with the tag',
  })
  tag_icon: string;
}

export class QrMerchantWithTaggedItemsResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant',
  })
  id: string;

  @ApiProperty({
    example: 'Delicious Food Co.',
    description: 'The name of the merchant',
  })
  name: string;

  @ApiProperty({
    example: 'Authentic Vietnamese cuisine with fresh ingredients',
    description: 'The description of the merchant',
  })
  description?: string;

  @ApiProperty({
    description: 'Cover image for the merchant with different sizes',
    nullable: true,
  })
  cover_image: UploadedImage | null;

  @ApiProperty({
    description: 'Logo image for the merchant with different sizes',
    nullable: true,
  })
  logo_image: UploadedImage | null;

  @ApiProperty({
    example: '+84901234567',
    description: 'The contact phone number of the merchant',
  })
  contact_phone?: string;

  @ApiProperty({
    example: '08:00:00',
    description: 'Operating hours start time',
  })
  operating_hours_start?: string;

  @ApiProperty({
    example: '22:00:00',
    description: 'Operating hours end time',
  })
  operating_hours_end?: string;

  @ApiProperty({
    example: 1,
    description: 'Display order for controlling merchant order in menu display',
  })
  display_order: number;

  @ApiProperty({
    description: 'Food items with tag information for this merchant',
    type: [QrFoodItemWithTagResponseDto],
  })
  food_items: QrFoodItemWithTagResponseDto[];
}

export class QrMerchantsWithTaggedItemsResponseDto {
  @ApiProperty({
    description: 'Table information based on QR code',
    type: QrTableResponseDto,
  })
  table: QrTableResponseDto;

  @ApiProperty({
    description:
      'All merchants with their food items including tag information',
    type: [QrMerchantWithTaggedItemsResponseDto],
  })
  merchants: QrMerchantWithTaggedItemsResponseDto[];
}

export class QrFoodItemResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food item',
  })
  id: string;

  @ApiProperty({
    example: 'Pho Bo',
    description: 'The name of the food item',
  })
  name: string;

  @ApiProperty({
    example: 'Traditional Vietnamese beef noodle soup',
    description: 'The description of the food item',
  })
  description?: string;

  @ApiProperty({
    example: 85000,
    description: 'The price of the food item in VND',
  })
  price: number;

  @ApiProperty({
    example: 'https://example.com/images/pho-bo.jpg',
    description: 'The image URL of the food item (deprecated)',
  })
  image_url?: string;

  @ApiProperty({
    description: 'Array of uploaded images with different sizes',
    type: 'array',
    nullable: true,
  })
  images: UploadedImage[] | null;

  @ApiProperty({
    example: true,
    description: 'Whether the food item is available for ordering',
  })
  is_available: boolean;

  @ApiProperty({
    example: 15,
    description: 'Estimated preparation time in minutes',
  })
  preparation_time_minutes: number;

  @ApiProperty({
    example: 1,
    description: 'Display order for controlling item order in menu',
  })
  display_order: number;

  @ApiProperty({
    example: false,
    description: 'Whether the food item is highlighted in the menu',
  })
  is_highlighted: boolean;
}

export class QrCategoryResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the food category',
  })
  id: string;

  @ApiProperty({
    example: 'Main Dishes',
    description: 'The name of the food category',
  })
  name: string;

  @ApiProperty({
    example: 'Primary meals and entrees',
    description: 'The description of the food category',
  })
  description?: string;

  @ApiProperty({
    example: 'https://example.com/icons/main-dishes.png',
    description: 'Optional icon URL for category display',
  })
  icon_url?: string;

  @ApiProperty({
    example: '#FF5722',
    description: 'Optional color code for UI theming',
  })
  color_code?: string;

  @ApiProperty({
    example: 1,
    description: 'Display order for controlling category order in menu',
  })
  display_order: number;

  @ApiProperty({
    example: true,
    description: 'Whether the food category is active',
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Food items in this category',
    type: [QrFoodItemResponseDto],
  })
  food_items: QrFoodItemResponseDto[];
}

export class QrMerchantResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The unique identifier of the merchant',
  })
  id: string;

  @ApiProperty({
    example: 'Delicious Food Co.',
    description: 'The name of the merchant',
  })
  name: string;

  @ApiProperty({
    example: 'Authentic Vietnamese cuisine with fresh ingredients',
    description: 'The description of the merchant',
  })
  description?: string;

  @ApiProperty({
    description: 'Cover image for the merchant with different sizes',
    nullable: true,
  })
  cover_image: UploadedImage | null;

  @ApiProperty({
    description: 'Logo image for the merchant with different sizes',
    nullable: true,
  })
  logo_image: UploadedImage | null;

  @ApiProperty({
    example: '+84901234567',
    description: 'The contact phone number of the merchant',
  })
  contact_phone?: string;

  @ApiProperty({
    example: '08:00:00',
    description: 'Operating hours start time',
  })
  operating_hours_start?: string;

  @ApiProperty({
    example: '22:00:00',
    description: 'Operating hours end time',
  })
  operating_hours_end?: string;

  @ApiProperty({
    example: 1,
    description: 'Display order for controlling merchant order in menu display',
  })
  display_order: number;

  @ApiProperty({
    description: 'Categories with food items for this merchant',
    type: [QrCategoryResponseDto],
  })
  categories: QrCategoryResponseDto[];
}

export class QrMerchantsResponseDto {
  @ApiProperty({
    description: 'Table information based on QR code',
    type: QrTableResponseDto,
  })
  table: QrTableResponseDto;

  @ApiProperty({
    description: 'All available food categories',
    type: [QrCategoryResponseDto],
  })
  categories: QrCategoryResponseDto[];

  @ApiProperty({
    description: 'All merchants with their menu organized by categories',
    type: [QrMerchantResponseDto],
  })
  merchants: QrMerchantResponseDto[];
}
