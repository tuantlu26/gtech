import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { FoodItem } from '../entities/food-item.entity';
import { Merchant } from '../entities/merchant.entity';
import { CreateFoodItemDto } from '../dto/create-food-item.dto';
import { UpdateFoodItemDto } from '../dto/update-food-item.dto';
import { ReorderFoodItemImagesDto } from '../dto/reorder-food-item-images.dto';
import {
  FileService,
  ImageProcessingOptions,
  UploadedImage,
} from '../../shared/services/file.service';

@Injectable()
export class FoodItemAdminService {
  private readonly logger = new Logger(FoodItemAdminService.name);

  constructor(
    @InjectRepository(FoodItem)
    private readonly foodItemRepository: Repository<FoodItem>,
    @InjectRepository(Merchant)
    private readonly merchantRepository: Repository<Merchant>,
    private readonly fileService: FileService,
  ) {}

  /**
   * Get all food items with filtering and pagination
   */
  async getAllFoodItems(filters: any): Promise<{
    items: FoodItem[];
    total: number;
    page: number;
    limit: number;
    pages: number;
  }> {
    const {
      page = 1,
      limit = 20,
      merchantId,
      tag,
      isAvailable,
      isHighlighted,
      search,
      sortBy = 'display_order',
      sortOrder = 'ASC',
    } = filters;

    const queryOptions: FindManyOptions<FoodItem> = {
      where: { is_active: true },
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sortBy]: sortOrder.toUpperCase() as 'ASC' | 'DESC',
      },
      relations: ['merchant'],
    };

    // Apply filters
    if (merchantId) {
      queryOptions.where = { ...queryOptions.where, merchant_id: merchantId };
    }

    if (tag) {
      queryOptions.where = { ...queryOptions.where, tag };
    }

    if (isAvailable !== undefined) {
      queryOptions.where = { ...queryOptions.where, is_available: isAvailable };
    }

    if (isHighlighted !== undefined) {
      queryOptions.where = {
        ...queryOptions.where,
        is_highlighted: isHighlighted,
      };
    }

    if (search) {
      queryOptions.where = [
        { ...queryOptions.where, name: Like(`%${search}%`) },
        { ...queryOptions.where, description: Like(`%${search}%`) },
      ];
    }

    const [items, total] =
      await this.foodItemRepository.findAndCount(queryOptions);
    const pages = Math.ceil(total / limit);

    this.logger.log(
      `Retrieved ${items.length} food items out of ${total} total`,
    );

    return {
      items,
      total,
      page,
      limit,
      pages,
    };
  }

  /**
   * Get food item by ID
   */
  async getFoodItemById(id: string): Promise<FoodItem> {
    const foodItem = await this.foodItemRepository.findOne({
      where: { id, is_active: true },
      relations: ['merchant'],
    });

    if (!foodItem) {
      throw new NotFoundException(`Food item with ID ${id} not found`);
    }

    this.logger.log(`Retrieved food item: ${foodItem.name}`);
    return foodItem;
  }

  /**
   * Create a new food item
   */
  async createFoodItem(
    createFoodItemDto: CreateFoodItemDto,
  ): Promise<FoodItem> {
    // Validate merchant exists
    const merchant = await this.merchantRepository.findOne({
      where: { id: createFoodItemDto.merchant_id, is_active: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found or inactive');
    }

    // Set default display order if not provided
    if (createFoodItemDto.display_order === undefined) {
      const maxDisplayOrder = await this.foodItemRepository
        .createQueryBuilder('food_item')
        .select('MAX(food_item.display_order)', 'max')
        .where('food_item.merchant_id = :merchantId', {
          merchantId: createFoodItemDto.merchant_id,
        })
        .getRawOne();

      createFoodItemDto.display_order = (maxDisplayOrder?.max || 0) + 1;
    }

    const foodItem = this.foodItemRepository.create(createFoodItemDto);
    const savedFoodItem = await this.foodItemRepository.save(foodItem);

    this.logger.log(
      `Created food item: ${savedFoodItem.name} (ID: ${savedFoodItem.id})`,
    );

    return this.getFoodItemById(savedFoodItem.id);
  }

  /**
   * Update an existing food item
   */
  async updateFoodItem(
    id: string,
    updateFoodItemDto: UpdateFoodItemDto,
  ): Promise<FoodItem> {
    const foodItem = await this.getFoodItemById(id);

    // Validate merchant if being updated
    if (updateFoodItemDto.merchant_id) {
      const merchant = await this.merchantRepository.findOne({
        where: { id: updateFoodItemDto.merchant_id, is_active: true },
      });

      if (!merchant) {
        throw new NotFoundException('Merchant not found or inactive');
      }
    }

    // Update food item
    Object.assign(foodItem, updateFoodItemDto);
    const updatedFoodItem = await this.foodItemRepository.save(foodItem);

    this.logger.log(
      `Updated food item: ${updatedFoodItem.name} (ID: ${updatedFoodItem.id})`,
    );

    return this.getFoodItemById(updatedFoodItem.id);
  }

  /**
   * Delete a food item (soft delete by setting is_active to false)
   */
  async deleteFoodItem(id: string): Promise<void> {
    const foodItem = await this.getFoodItemById(id);

    // Soft delete by setting is_active to false
    foodItem.is_active = false;
    await this.foodItemRepository.save(foodItem);

    this.logger.log(
      `Deleted (deactivated) food item: ${foodItem.name} (ID: ${id})`,
    );
  }

  /**
   * Highlight a food item
   */
  async highlightFoodItem(id: string): Promise<FoodItem> {
    const foodItem = await this.getFoodItemById(id);

    foodItem.is_highlighted = true;
    const updatedFoodItem = await this.foodItemRepository.save(foodItem);

    this.logger.log(
      `Highlighted food item: ${updatedFoodItem.name} (ID: ${id})`,
    );
    return this.getFoodItemById(id);
  }

  /**
   * Unhighlight a food item
   */
  async unhighlightFoodItem(id: string): Promise<FoodItem> {
    const foodItem = await this.getFoodItemById(id);

    foodItem.is_highlighted = false;
    const updatedFoodItem = await this.foodItemRepository.save(foodItem);

    this.logger.log(
      `Unhighlighted food item: ${updatedFoodItem.name} (ID: ${id})`,
    );
    return this.getFoodItemById(id);
  }

  /**
   * Upload image for food item
   */
  async uploadFoodItemImage(
    foodItemId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const foodItem = await this.getFoodItemById(foodItemId);

    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const uploadedImage = await this.fileService.uploadImage(
      file,
      `food-items/${foodItemId}`,
      options,
    );

    // Update food item images
    const existingImages = foodItem.images || [];
    const updatedImages = [...existingImages, uploadedImage];

    await this.foodItemRepository.update(foodItemId, {
      images: updatedImages,
      // Update main image_url if it's the first image
      ...(existingImages.length === 0 && {
        image_url: uploadedImage.sizes?.medium || uploadedImage.sizes?.original,
      }),
    });

    this.logger.log(
      `Uploaded image for food item: ${foodItem.name} (ID: ${foodItemId})`,
    );
    return uploadedImage;
  }

  /**
   * Get food item images
   */
  async getFoodItemImages(foodItemId: string): Promise<UploadedImage[]> {
    const foodItem = await this.getFoodItemById(foodItemId);
    return foodItem.images || [];
  }

  /**
   * Delete food item image
   */
  async deleteFoodItemImage(
    foodItemId: string,
    imageId: string,
  ): Promise<void> {
    const foodItem = await this.getFoodItemById(foodItemId);

    if (!foodItem.images || foodItem.images.length === 0) {
      throw new NotFoundException('No images found for this food item');
    }

    const imageIndex = foodItem.images.findIndex((img) => img.id === imageId);

    if (imageIndex === -1) {
      throw new NotFoundException('Image not found');
    }

    const imageToDelete = foodItem.images[imageIndex];

    // Delete the physical file
    await this.fileService.deleteImage(
      imageToDelete.id,
      `food-items/${foodItemId}`,
    );

    // Remove from database
    const updatedImages = foodItem.images.filter((img) => img.id !== imageId);
    await this.foodItemRepository.update(foodItemId, {
      images: updatedImages,
      // Update main image_url if we deleted the main image
      ...(updatedImages.length > 0 &&
        foodItem.image_url ===
          (imageToDelete.sizes?.medium || imageToDelete.sizes?.original) && {
          image_url:
            updatedImages[0].sizes?.medium || updatedImages[0].sizes?.original,
        }),
      // Clear main image_url if no images left
      ...(updatedImages.length === 0 && { image_url: null }),
    });

    this.logger.log(
      `Deleted image ${imageId} for food item: ${foodItem.name} (ID: ${foodItemId})`,
    );
  }

  /**
   * Reorder food item images
   */
  async reorderFoodItemImages(
    foodItemId: string,
    reorderImagesDto: ReorderFoodItemImagesDto,
  ): Promise<UploadedImage[]> {
    const foodItem = await this.getFoodItemById(foodItemId);

    if (!foodItem.images || foodItem.images.length === 0) {
      throw new BadRequestException('No images found for this food item');
    }

    const { imageIds } = reorderImagesDto;

    // Validate that all provided image IDs exist
    const existingImageIds = foodItem.images.map((img) => img.id);
    const invalidIds = imageIds.filter((id) => !existingImageIds.includes(id));

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid image IDs: ${invalidIds.join(', ')}`,
      );
    }

    // Reorder images based on provided order
    const reorderedImages = imageIds.map(
      (id) => foodItem.images!.find((img) => img.id === id)!,
    );

    await this.foodItemRepository.update(foodItemId, {
      images: reorderedImages,
    });

    this.logger.log(
      `Reordered images for food item: ${foodItem.name} (ID: ${foodItemId})`,
    );

    return reorderedImages;
  }
}
