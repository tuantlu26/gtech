import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Logger,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { AdminRoles } from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import { FoodItemAdminService } from '../services/food-item-admin.service';
import { FoodItem } from '../entities/food-item.entity';
import { CreateFoodItemDto } from '../dto/create-food-item.dto';
import { UpdateFoodItemDto } from '../dto/update-food-item.dto';
import { UploadFoodItemImageDto } from '../dto/upload-food-item-image.dto';
import { ReorderFoodItemImagesDto } from '../dto/reorder-food-item-images.dto';
import { UploadedImage } from '../../shared/services/file.service';
import { FoodTag } from '../enums/food-tag.enum';

@ApiTags('Food Item Management (Super Admin Only)')
@Controller({
  path: 'admin/food-items',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class FoodItemAdminController {
  private readonly logger = new Logger(FoodItemAdminController.name);

  constructor(private readonly foodItemAdminService: FoodItemAdminService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all food items',
    description:
      'Get all food items with advanced filtering and pagination (Super Admin only)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 20, max: 100)',
  })
  @ApiQuery({
    name: 'merchantId',
    required: false,
    type: String,
    description: 'Filter by merchant ID',
  })
  @ApiQuery({
    name: 'tag',
    enum: FoodTag,
    required: false,
    description: 'Filter by tag (drink, food, toppings)',
  })
  @ApiQuery({
    name: 'isAvailable',
    type: Boolean,
    required: false,
    description: 'Filter by availability status',
  })
  @ApiQuery({
    name: 'isHighlighted',
    type: Boolean,
    required: false,
    description: 'Filter by highlight status',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by name or description',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['name', 'price', 'created_at', 'display_order'],
    description: 'Sort by field (default: display_order)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order (default: ASC)',
  })
  @ApiResponse({
    status: 200,
    description: 'Food items retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/FoodItem' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        pages: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAllFoodItems(@Query() filters: any) {
    this.logger.log(
      `Fetching food items with filters: ${JSON.stringify(filters)}`,
    );
    return this.foodItemAdminService.getAllFoodItems(filters);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get food item by ID',
    description: 'Get a specific food item by ID (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Food item retrieved successfully',
    type: FoodItem,
  })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getFoodItemById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FoodItem> {
    this.logger.log(`Fetching food item with ID: ${id}`);
    return this.foodItemAdminService.getFoodItemById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create food item',
    description: 'Create a new food item (Super Admin only)',
  })
  @ApiBody({ type: CreateFoodItemDto })
  @ApiResponse({
    status: 201,
    description: 'Food item created successfully',
    type: FoodItem,
  })
  @ApiResponse({ status: 400, description: 'Invalid food item data' })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async createFoodItem(
    @Body() createFoodItemDto: CreateFoodItemDto,
  ): Promise<FoodItem> {
    this.logger.log(`Creating food item: ${createFoodItemDto.name}`);
    return this.foodItemAdminService.createFoodItem(createFoodItemDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update food item',
    description: 'Update food item information (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiBody({ type: UpdateFoodItemDto })
  @ApiResponse({
    status: 200,
    description: 'Food item updated successfully',
    type: FoodItem,
  })
  @ApiResponse({ status: 400, description: 'Invalid food item data' })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateFoodItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFoodItemDto: UpdateFoodItemDto,
  ): Promise<FoodItem> {
    this.logger.log(`Updating food item with ID: ${id}`);
    return this.foodItemAdminService.updateFoodItem(id, updateFoodItemDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete food item',
    description: 'Delete a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Food item deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteFoodItem(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting food item with ID: ${id}`);
    await this.foodItemAdminService.deleteFoodItem(id);
    return { message: 'Food item deleted successfully' };
  }

  @Post(':id/highlight')
  @ApiOperation({
    summary: 'Highlight food item',
    description: 'Mark a food item as highlighted (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Food item highlighted successfully',
    type: FoodItem,
  })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async highlightFoodItem(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FoodItem> {
    this.logger.log(`Highlighting food item with ID: ${id}`);
    return this.foodItemAdminService.highlightFoodItem(id);
  }

  @Post(':id/unhighlight')
  @ApiOperation({
    summary: 'Unhighlight food item',
    description: 'Remove highlight from a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Food item unhighlighted successfully',
    type: FoodItem,
  })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async unhighlightFoodItem(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FoodItem> {
    this.logger.log(`Unhighlighting food item with ID: ${id}`);
    return this.foodItemAdminService.unhighlightFoodItem(id);
  }

  @Post(':id/images')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload food item image',
    description: 'Upload an image for a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiBody({ type: UploadFoodItemImageDto })
  @ApiQuery({
    name: 'generateWebP',
    type: Boolean,
    required: false,
    description: 'Generate WebP format (default: true)',
  })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid file or food item not found',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async uploadFoodItemImage(
    @Param('id', ParseUUIDPipe) foodItemId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    this.logger.log(`Uploading image for food item: ${foodItemId}`);
    return this.foodItemAdminService.uploadFoodItemImage(foodItemId, file, {
      generateWebP,
    });
  }

  @Get(':id/images')
  @ApiOperation({
    summary: 'Get food item images',
    description: 'Get all images for a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Images retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          originalName: { type: 'string' },
          sizes: {
            type: 'object',
            properties: {
              thumbnail: { type: 'string' },
              small: { type: 'string' },
              medium: { type: 'string' },
              large: { type: 'string' },
              original: { type: 'string' },
            },
          },
          uploadedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getFoodItemImages(
    @Param('id', ParseUUIDPipe) foodItemId: string,
  ): Promise<UploadedImage[]> {
    this.logger.log(`Getting images for food item: ${foodItemId}`);
    return this.foodItemAdminService.getFoodItemImages(foodItemId);
  }

  @Delete(':id/images/:imageId')
  @ApiOperation({
    summary: 'Delete food item image',
    description: 'Delete a specific image for a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiParam({
    name: 'imageId',
    type: 'string',
    format: 'uuid',
    description: 'Image ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Image deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Food item or image not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteFoodItemImage(
    @Param('id', ParseUUIDPipe) foodItemId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting image ${imageId} for food item: ${foodItemId}`);
    await this.foodItemAdminService.deleteFoodItemImage(foodItemId, imageId);
    return { message: 'Image deleted successfully' };
  }

  @Put(':id/images/reorder')
  @ApiOperation({
    summary: 'Reorder food item images',
    description: 'Reorder images for a food item (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Food item ID',
  })
  @ApiBody({ type: ReorderFoodItemImagesDto })
  @ApiResponse({
    status: 200,
    description: 'Images reordered successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          originalName: { type: 'string' },
          sizes: {
            type: 'object',
            properties: {
              thumbnail: { type: 'string' },
              small: { type: 'string' },
              medium: { type: 'string' },
              large: { type: 'string' },
              original: { type: 'string' },
            },
          },
          uploadedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid image order data' })
  @ApiResponse({ status: 404, description: 'Food item not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async reorderFoodItemImages(
    @Param('id', ParseUUIDPipe) foodItemId: string,
    @Body() reorderImagesDto: ReorderFoodItemImagesDto,
  ): Promise<UploadedImage[]> {
    this.logger.log(`Reordering images for food item: ${foodItemId}`);
    return this.foodItemAdminService.reorderFoodItemImages(
      foodItemId,
      reorderImagesDto,
    );
  }

  @Get('test/admin')
  @ApiOperation({
    summary: 'Test admin access',
    description:
      'Test endpoint for food item management admin access verification',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin access confirmed',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        timestamp: { type: 'string' },
      },
    },
  })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  testAdminAccess(): { message: string; timestamp: string } {
    return {
      message: 'Food item management admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
