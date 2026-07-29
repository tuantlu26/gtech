import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FoodCourtTable } from './entities/food-court-table.entity';
import { Merchant } from './entities/merchant.entity';
import { FoodItem } from './entities/food-item.entity';
import { FoodOrder, OrderStatus } from './entities/food-order.entity';
import { MerchantOrder } from './entities/merchant-order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { CreateFoodOrderDto } from './dto/create-food-order.dto';
import { CreateFoodItemDto } from './dto/create-food-item.dto';
import { UpdateFoodItemDto } from './dto/update-food-item.dto';
import { CreateMerchantDto } from './dto/create-merchant.dto';
import { CreateFoodCourtTableDto } from './dto/create-food-court-table.dto';
import { UpdateFoodCourtTableDto } from './dto/update-food-court-table.dto';
import { TableResponseDto } from './dto/table-response.dto';
import {
  FileService,
  UploadedImage,
  ImageProcessingOptions,
} from '../shared/services/file.service';
import {
  FoodTag,
  FOOD_TAG_LABELS,
  FOOD_TAG_COLORS,
  FOOD_TAG_ICONS,
} from './enums/food-tag.enum';
import { BidvOpenApiService } from 'src/bidv-openapi/bidv-openapi.service';
import { IBidvGenerateQrCodeReq } from 'src/bidv-openapi/interfaces/bidv-openapi.interface';
import { generateAlphanumericCode } from 'src/shared/utils/generate-random-code.utils';
import { generateQrExpirationTime } from 'src/shared/utils/qr-expiration.utils';

/**
 * Service for managing food court operations including menu display and order processing
 */
@Injectable()
export class FoodCourtService {
  constructor(
    @InjectRepository(FoodCourtTable)
    private readonly tableRepository: Repository<FoodCourtTable>,
    @InjectRepository(Merchant)
    private readonly merchantRepository: Repository<Merchant>,
    @InjectRepository(FoodItem)
    private readonly foodItemRepository: Repository<FoodItem>,
    @InjectRepository(FoodOrder)
    private readonly orderRepository: Repository<FoodOrder>,
    @InjectRepository(MerchantOrder)
    private readonly merchantOrderRepository: Repository<MerchantOrder>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(OrderStatusHistory)
    private readonly statusHistoryRepository: Repository<OrderStatusHistory>,
    private readonly fileService: FileService,
    private readonly bidvOpenApiService: BidvOpenApiService,
  ) {}

  /**
   * Create a new food order
   */
  async createOrder(createOrderDto: CreateFoodOrderDto): Promise<FoodOrder> {
    // Validate input
    if (!createOrderDto.items || createOrderDto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    // Validate table if delivery type is table delivery
    if (createOrderDto.delivery_type === 'table_delivery') {
      if (!createOrderDto.food_court_table_id) {
        throw new BadRequestException(
          'Table ID is required for table delivery orders',
        );
      }

      const table = await this.tableRepository.findOne({
        where: { id: createOrderDto.food_court_table_id, is_active: true },
      });

      if (!table) {
        throw new NotFoundException('Table not found or inactive');
      }
    }

    // Validate food items exist and are available
    const foodItemIds = createOrderDto.items.map((item) => item.food_item_id);
    const foodItems = await this.foodItemRepository
      .createQueryBuilder('food_item')
      .leftJoinAndSelect('food_item.merchant', 'merchant')
      .where('food_item.id IN (:...ids)', { ids: foodItemIds })
      .andWhere('food_item.is_active = :isActive', { isActive: true })
      .getMany();

    if (foodItems.length !== foodItemIds.length) {
      throw new BadRequestException('One or more food items not found');
    }

    // Check if all items are available
    const unavailableItems = foodItems.filter((item) => !item.is_available);
    if (unavailableItems.length > 0) {
      throw new BadRequestException(
        `The following items are not available: ${unavailableItems
          .map((item) => item.name)
          .join(', ')}`,
      );
    }

    // Create order number
    const orderNumber = await this.generateOrderNumber();

    // Group items by merchant
    const merchantGroups = this.groupItemsByMerchant(
      createOrderDto.items,
      foodItems,
    );

    // Calculate total amount
    const totalAmount = this.calculateTotalAmount(
      createOrderDto.items,
      foodItems,
    );

    const customerId = await this.generateCustomerId();
    const bodyGenerateQr: Omit<IBidvGenerateQrCodeReq, 'name' | 'serviceId'> = {
      amount: totalAmount.toString(),
      description: orderNumber,
      code: customerId,
    };

    const paymentResponeData =
      await this.bidvOpenApiService.generateQrCode(bodyGenerateQr);
    const qrExpirationTime = generateQrExpirationTime();

    // Create main food order
    const foodOrder = this.orderRepository.create({
      food_court_table_id: createOrderDto.food_court_table_id,
      order_number: orderNumber,
      delivery_type: createOrderDto.delivery_type,
      special_instructions: createOrderDto.special_instructions,
      total_amount: totalAmount,
      payment_method: createOrderDto.payment_method,
      ordered_at: new Date(),
      payment_response_data: paymentResponeData,
      customer_id: customerId,
      qr_code_expires_at: qrExpirationTime,
    });

    const savedOrder = await this.orderRepository.save(foodOrder);

    // Create merchant orders and order items
    await this.createMerchantOrdersAndItems(
      savedOrder,
      merchantGroups,
      createOrderDto.items,
      foodItems,
    );

    // Create initial status history
    await this.createStatusHistory(savedOrder.id, 'pending', 'Order created');

    // Return the complete order with relations
    return this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: [
        'food_court_table',
        'merchant_orders',
        'merchant_orders.merchant',
        'merchant_orders.order_items',
        'merchant_orders.order_items.food_item',
        'status_history',
      ],
    });
  }

  /**
   * Get table information by ID
   */
  async getTableById(tableId: string) {
    const table = await this.tableRepository.findOne({
      where: { id: tableId, is_active: true },
    });

    if (!table) {
      throw new NotFoundException('Table not found or inactive');
    }

    return table;
  }

  /**
   * Create a new food court table
   */
  async createTable(
    createTableDto: CreateFoodCourtTableDto,
  ): Promise<FoodCourtTable> {
    // Check if table number already exists
    const existingTableWithNumber = await this.tableRepository.findOne({
      where: { table_number: createTableDto.table_number },
    });

    if (existingTableWithNumber) {
      throw new BadRequestException('Table number already exists');
    }

    // Check if QR code already exists
    const existingTableWithQR = await this.tableRepository.findOne({
      where: { qr_code: createTableDto.qr_code },
    });

    if (existingTableWithQR) {
      throw new BadRequestException('QR code already exists');
    }

    const table = this.tableRepository.create(createTableDto);
    return this.tableRepository.save(table);
  }

  /**
   * Get all tables with optional filtering
   */
  async getAllTables(isActive?: boolean): Promise<TableResponseDto[]> {
    const where = isActive !== undefined ? { is_active: isActive } : {};

    const tables = await this.tableRepository.find({
      where,
      order: { table_number: 'ASC' },
    });

    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';

    return tables.map((table) => ({
      ...table,
      qr_link: `${baseUrl}/merchants?qr=${table.qr_code}`,
    }));
  }

  /**
   * Update a table
   */
  async updateTable(
    tableId: string,
    updateTableDto: UpdateFoodCourtTableDto,
  ): Promise<FoodCourtTable> {
    const table = await this.tableRepository.findOne({
      where: { id: tableId },
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    // Check if table number already exists (if updating table_number)
    if (
      updateTableDto.table_number &&
      updateTableDto.table_number !== table.table_number
    ) {
      const existingTableWithNumber = await this.tableRepository.findOne({
        where: { table_number: updateTableDto.table_number },
      });

      if (existingTableWithNumber) {
        throw new BadRequestException('Table number already exists');
      }
    }

    // Check if QR code already exists (if updating qr_code)
    if (updateTableDto.qr_code && updateTableDto.qr_code !== table.qr_code) {
      const existingTableWithQR = await this.tableRepository.findOne({
        where: { qr_code: updateTableDto.qr_code },
      });

      if (existingTableWithQR) {
        throw new BadRequestException('QR code already exists');
      }
    }

    await this.tableRepository.update(tableId, updateTableDto);
    return this.tableRepository.findOne({ where: { id: tableId } });
  }

  /**
   * Delete a table (soft delete by setting is_active to false)
   */
  async deleteTable(tableId: string): Promise<void> {
    const table = await this.tableRepository.findOne({
      where: { id: tableId },
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    await this.tableRepository.update(tableId, { is_active: false });
  }

  /**
   * Get all active merchants
   */
  async getMerchants() {
    const merchants = await this.merchantRepository.find({
      where: { is_active: true },
      order: { display_order: 'ASC' },
      select: [
        'id',
        'name',
        'description',
        'cover_image',
        'logo_image',
        'contact_phone',
        'operating_hours_start',
        'operating_hours_end',
        'is_active',
        'display_order',
      ],
    });

    return { merchants };
  }

  /**
   * Create a new merchant
   */
  async createMerchant(
    createMerchantDto: CreateMerchantDto,
  ): Promise<Merchant> {
    const merchant = this.merchantRepository.create(createMerchantDto);
    return this.merchantRepository.save(merchant);
  }

  /**
   * Get menu items for a specific merchant organized by tags
   */
  async getMenuByMerchant(merchantId: string) {
    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId, is_active: true },
      select: [
        'id',
        'name',
        'description',
        'cover_image',
        'logo_image',
        'contact_phone',
        'operating_hours_start',
        'operating_hours_end',
      ],
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found or inactive');
    }

    // Get all food items for this merchant
    const foodItems = await this.foodItemRepository.find({
      where: {
        merchant_id: merchantId,
        is_available: true,
        is_active: true,
      },
      order: {
        tag: 'ASC',
        name: 'ASC',
      },
    });

    // Group food items by tag
    const tagGroups: Record<string, any[]> = {};

    // Initialize all tags
    Object.values(FoodTag).forEach((tag) => {
      tagGroups[tag] = [];
    });

    // Group items by their tags
    foodItems.forEach((item) => {
      if (tagGroups[item.tag]) {
        tagGroups[item.tag].push({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          images: item.images,
          preparation_time_minutes: item.preparation_time_minutes,
          is_highlighted: item.is_highlighted,
        });
      }
    });

    // Convert to categories format with tag metadata
    const categories = Object.entries(tagGroups)
      .filter(([, items]) => items.length > 0)
      .map(([tag, items]) => ({
        id: tag,
        name: FOOD_TAG_LABELS[tag as FoodTag],
        description: `${FOOD_TAG_LABELS[tag as FoodTag]} for ${merchant.name}`,
        icon_url: FOOD_TAG_ICONS[tag as FoodTag],
        color_code: FOOD_TAG_COLORS[tag as FoodTag],
        food_items: items,
      }));

    return {
      merchant,
      categories,
    };
  }

  /**
   * Get merchants by QR code with food items and tags (no categories)
   */
  async getMerchantsByQR(qrCode: string) {
    const table = await this.tableRepository.findOne({
      where: { qr_code: qrCode, is_active: true },
      select: ['id', 'table_number', 'qr_code', 'is_active'],
    });

    if (!table) {
      throw new NotFoundException('Table not found or inactive');
    }

    // Get all active merchants with their food items
    const merchants = await this.merchantRepository.find({
      where: { is_active: true },
      order: { display_order: 'ASC' },
      relations: ['food_items'],
      select: [
        'id',
        'name',
        'description',
        'cover_image',
        'logo_image',
        'contact_phone',
        'operating_hours_start',
        'operating_hours_end',
        'display_order',
      ],
    });

    // Transform merchants to include food items with tag information
    const merchantsWithTaggedItems = merchants.map((merchant) => {
      // Filter active food items and add tag information
      const activeFoodItemsWithTags = merchant.food_items
        .filter((item) => item.is_available)
        .sort((a, b) => a.display_order - b.display_order)
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          images: item.images,
          is_available: item.is_available,
          preparation_time_minutes: item.preparation_time_minutes,
          display_order: item.display_order,
          is_highlighted: item.is_highlighted,
          tag: item.tag,
          tag_name: FOOD_TAG_LABELS[item.tag],
          tag_color: FOOD_TAG_COLORS[item.tag],
          tag_icon: FOOD_TAG_ICONS[item.tag],
        }));

      return {
        id: merchant.id,
        name: merchant.name,
        description: merchant.description,
        cover_image: merchant.cover_image,
        logo_image: merchant.logo_image,
        contact_phone: merchant.contact_phone,
        operating_hours_start: merchant.operating_hours_start,
        operating_hours_end: merchant.operating_hours_end,
        display_order: merchant.display_order,
        food_items: activeFoodItemsWithTags,
      };
    });

    return {
      table,
      merchants: merchantsWithTaggedItems,
    };
  }

  /**
   * Upload cover image for a merchant
   */
  async uploadMerchantCoverImage(
    merchantId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    console.log('[uploadMerchantCoverImage] Starting upload process', {
      merchantId,
      fileOriginalName: file?.originalname,
      fileSize: file?.size,
      fileMimetype: file?.mimetype,
      options,
    });

    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId, is_active: true },
    });

    if (!merchant) {
      console.log('[uploadMerchantCoverImage] Merchant not found', {
        merchantId,
      });
      throw new NotFoundException('Merchant not found or inactive');
    }

    console.log('[uploadMerchantCoverImage] Merchant found', {
      merchantId: merchant.id,
      merchantName: merchant.name,
      hasExistingCover: !!merchant.cover_image,
    });

    console.log('[uploadMerchantCoverImage] Validating image file');
    this.fileService.validateImageFile(file);
    console.log('[uploadMerchantCoverImage] Image file validation passed');

    try {
      // Delete existing cover image if exists
      if (merchant.cover_image) {
        console.log(
          '[uploadMerchantCoverImage] Deleting existing cover image',
          {
            existingImageId: merchant.cover_image.id,
          },
        );
        await this.fileService.deleteImage(
          merchant.cover_image.id,
          `merchants/${merchantId}/cover`,
        );
        console.log('[uploadMerchantCoverImage] Existing cover image deleted');
      }

      const uploadPath = `merchants/${merchantId}/cover`;
      console.log('[uploadMerchantCoverImage] Starting file upload', {
        uploadPath,
        options,
        fileDetails: {
          originalname: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          buffer: file.buffer
            ? `Buffer length: ${file.buffer.length}`
            : 'No buffer',
        },
      });

      const uploadedImage = await this.fileService.uploadImage(
        file,
        uploadPath,
        options,
      );

      console.log('[uploadMerchantCoverImage] File upload successful', {
        uploadedImageId: uploadedImage.id,
        uploadedImage,
      });

      console.log('[uploadMerchantCoverImage] Updating merchant record');
      await this.merchantRepository.update(merchantId, {
        cover_image: uploadedImage,
      });

      console.log(
        '[uploadMerchantCoverImage] Upload process completed successfully',
      );
      return uploadedImage;
    } catch (error) {
      console.error('[uploadMerchantCoverImage] Upload failed', {
        error: error.message,
        stack: error.stack,
        merchantId,
        fileName: file?.originalname,
      });
      throw new BadRequestException(
        `Failed to upload cover image: ${error.message}`,
      );
    }
  }

  /**
   * Upload logo image for a merchant
   */
  async uploadMerchantLogoImage(
    merchantId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    console.log('[uploadMerchantLogoImage] Starting upload process', {
      merchantId,
      fileOriginalName: file?.originalname,
      fileSize: file?.size,
      fileMimetype: file?.mimetype,
      options,
    });

    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId, is_active: true },
    });

    if (!merchant) {
      console.log('[uploadMerchantLogoImage] Merchant not found', {
        merchantId,
      });
      throw new NotFoundException('Merchant not found or inactive');
    }

    console.log('[uploadMerchantLogoImage] Merchant found', {
      merchantId: merchant.id,
      merchantName: merchant.name,
      hasExistingLogo: !!merchant.logo_image,
    });

    console.log('[uploadMerchantLogoImage] Validating image file');
    this.fileService.validateImageFile(file);
    console.log('[uploadMerchantLogoImage] Image file validation passed');

    try {
      // Delete existing logo image if exists
      if (merchant.logo_image) {
        console.log('[uploadMerchantLogoImage] Deleting existing logo image', {
          existingImageId: merchant.logo_image.id,
        });
        await this.fileService.deleteImage(
          merchant.logo_image.id,
          `merchants/${merchantId}/logo`,
        );
        console.log('[uploadMerchantLogoImage] Existing logo image deleted');
      }

      const uploadPath = `merchants/${merchantId}/logo`;
      console.log('[uploadMerchantLogoImage] Starting file upload', {
        uploadPath,
        options,
        fileDetails: {
          originalname: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          buffer: file.buffer
            ? `Buffer length: ${file.buffer.length}`
            : 'No buffer',
        },
      });

      const uploadedImage = await this.fileService.uploadImage(
        file,
        uploadPath,
        options,
      );

      console.log('[uploadMerchantLogoImage] File upload successful', {
        uploadedImageId: uploadedImage.id,
        uploadedImage,
      });

      console.log('[uploadMerchantLogoImage] Updating merchant record');
      await this.merchantRepository.update(merchantId, {
        logo_image: uploadedImage,
      });

      console.log(
        '[uploadMerchantLogoImage] Upload process completed successfully',
      );
      return uploadedImage;
    } catch (error) {
      console.error('[uploadMerchantLogoImage] Upload failed', {
        error: error.message,
        stack: error.stack,
        merchantId,
        fileName: file?.originalname,
      });
      throw new BadRequestException(
        `Failed to upload logo image: ${error.message}`,
      );
    }
  }

  /**
   * Delete merchant cover image
   */
  async deleteMerchantCoverImage(merchantId: string): Promise<void> {
    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId, is_active: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found or inactive');
    }

    if (!merchant.cover_image) {
      throw new NotFoundException('No cover image found for this merchant');
    }

    try {
      await this.fileService.deleteImage(
        merchant.cover_image.id,
        `merchants/${merchantId}/cover`,
      );
      await this.merchantRepository.update(merchantId, { cover_image: null });
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete cover image: ${error.message}`,
      );
    }
  }

  /**
   * Delete merchant logo image
   */
  async deleteMerchantLogoImage(merchantId: string): Promise<void> {
    const merchant = await this.merchantRepository.findOne({
      where: { id: merchantId, is_active: true },
    });

    if (!merchant) {
      throw new NotFoundException('Merchant not found or inactive');
    }

    if (!merchant.logo_image) {
      throw new NotFoundException('No logo image found for this merchant');
    }

    try {
      await this.fileService.deleteImage(
        merchant.logo_image.id,
        `merchants/${merchantId}/logo`,
      );
      await this.merchantRepository.update(merchantId, { logo_image: null });
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete logo image: ${error.message}`,
      );
    }
  }

  // Food Item CRUD Operations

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

    const foodItem = this.foodItemRepository.create(createFoodItemDto);
    return this.foodItemRepository.save(foodItem);
  }

  /**
   * Get all food items with optional filtering
   */
  async findAllFoodItems(
    merchantId?: string,
    tag?: FoodTag,
    isAvailable?: boolean,
    isHighlighted?: boolean,
  ): Promise<FoodItem[]> {
    const where: any = {};

    if (merchantId) {
      where.merchant_id = merchantId;
    }

    if (tag) {
      where.tag = tag;
    }

    if (typeof isAvailable === 'boolean') {
      where.is_available = isAvailable;
    }

    if (typeof isHighlighted === 'boolean') {
      where.is_highlighted = isHighlighted;
    }

    return this.foodItemRepository.find({
      where: { ...where, is_active: true },
      order: { name: 'ASC' },
      relations: ['merchant'],
    });
  }

  /**
   * Get a single food item by ID
   */
  async findOneFoodItem(id: string): Promise<FoodItem> {
    const foodItem = await this.foodItemRepository.findOne({
      where: { id, is_active: true },
      relations: ['merchant'],
    });

    if (!foodItem) {
      throw new NotFoundException(`Food item with ID ${id} not found`);
    }

    return foodItem;
  }

  /**
   * Update a food item
   */
  async updateFoodItem(
    id: string,
    updateFoodItemDto: UpdateFoodItemDto,
  ): Promise<FoodItem> {
    const foodItem = await this.foodItemRepository.findOne({
      where: { id, is_active: true },
    });

    if (!foodItem) {
      throw new NotFoundException('Food item not found');
    }

    // If updating merchant, validate it exists
    if (updateFoodItemDto.merchant_id) {
      const merchant = await this.merchantRepository.findOne({
        where: { id: updateFoodItemDto.merchant_id, is_active: true },
      });

      if (!merchant) {
        throw new NotFoundException('Merchant not found or inactive');
      }
    }

    Object.assign(foodItem, updateFoodItemDto);
    return this.foodItemRepository.save(foodItem);
  }

  /**
   * Delete a food item (soft delete by setting is_active to false)
   */
  async removeFoodItem(id: string): Promise<void> {
    const foodItem = await this.findOneFoodItem(id);

    // Soft delete by setting is_active to false
    foodItem.is_active = false;
    await this.foodItemRepository.save(foodItem);
  }

  // Food Item Image Management

  /**
   * Upload an image for a food item
   */
  async uploadFoodItemImage(
    foodItemId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const foodItem = await this.findOneFoodItem(foodItemId);

    this.fileService.validateImageFile(file);

    try {
      const uploadedImage = await this.fileService.uploadImage(
        file,
        `food-items/${foodItemId}`,
        options,
      );

      const currentImages = foodItem.images || [];
      const updatedImages = [...currentImages, uploadedImage];

      await this.foodItemRepository.update(foodItemId, {
        images: updatedImages,
      });

      return uploadedImage;
    } catch (error) {
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }
  }

  /**
   * Get all images for a food item
   */
  async getFoodItemImages(foodItemId: string): Promise<UploadedImage[]> {
    const foodItem = await this.findOneFoodItem(foodItemId);
    return foodItem.images || [];
  }

  /**
   * Delete a specific image from a food item
   */
  async deleteFoodItemImage(
    foodItemId: string,
    imageId: string,
  ): Promise<void> {
    const foodItem = await this.findOneFoodItem(foodItemId);

    if (!foodItem.images || foodItem.images.length === 0) {
      throw new NotFoundException('No images found for this food item');
    }

    const imageToDelete = foodItem.images.find((img) => img.id === imageId);
    if (!imageToDelete) {
      throw new NotFoundException(`Image with ID ${imageId} not found`);
    }

    try {
      await this.fileService.deleteImage(imageId, `food-items/${foodItemId}`);

      const updatedImages = foodItem.images.filter((img) => img.id !== imageId);
      await this.foodItemRepository.update(foodItemId, {
        images: updatedImages,
      });
    } catch (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  /**
   * Delete all images for a food item
   */
  async deleteAllFoodItemImages(foodItemId: string): Promise<void> {
    const foodItem = await this.findOneFoodItem(foodItemId);

    if (!foodItem.images || foodItem.images.length === 0) {
      return;
    }

    try {
      const deletePromises = foodItem.images.map((image) =>
        this.fileService.deleteImage(image.id, `food-items/${foodItemId}`),
      );
      await Promise.all(deletePromises);

      await this.foodItemRepository.update(foodItemId, { images: null });
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete all images: ${error.message}`,
      );
    }
  }

  /**
   * Reorder food item images
   */
  async reorderFoodItemImages(
    foodItemId: string,
    imageIds: string[],
  ): Promise<UploadedImage[]> {
    const foodItem = await this.findOneFoodItem(foodItemId);

    if (!foodItem.images || foodItem.images.length === 0) {
      throw new NotFoundException('No images found for this food item');
    }

    const existingImageIds = foodItem.images.map((img) => img.id);
    const invalidIds = imageIds.filter((id) => !existingImageIds.includes(id));

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid image IDs: ${invalidIds.join(', ')}`,
      );
    }

    if (imageIds.length !== foodItem.images.length) {
      throw new BadRequestException(
        'All image IDs must be provided for reordering',
      );
    }

    const reorderedImages = imageIds.map((id) =>
      foodItem.images.find((img) => img.id === id),
    );

    await this.foodItemRepository.update(foodItemId, {
      images: reorderedImages,
    });

    return reorderedImages;
  }

  // Food Item Highlighting Methods

  /**
   * Get all highlighted food items
   */
  async getHighlightedFoodItems(): Promise<FoodItem[]> {
    return this.foodItemRepository
      .createQueryBuilder('food_item')
      .leftJoinAndSelect('food_item.merchant', 'merchant')
      .where('food_item.is_highlighted = :isHighlighted', {
        isHighlighted: true,
      })
      .andWhere('food_item.is_available = :isAvailable', { isAvailable: true })
      .andWhere('food_item.is_active = :isActive', { isActive: true })
      .andWhere('merchant.is_active = :merchantActive', {
        merchantActive: true,
      })
      .orderBy('food_item.display_order', 'ASC')
      .addOrderBy('food_item.name', 'ASC')
      .getMany();
  }

  /**
   * Highlight a food item
   */
  async highlightFoodItem(id: string): Promise<FoodItem> {
    await this.findOneFoodItem(id);
    await this.foodItemRepository.update(id, { is_highlighted: true });
    return this.findOneFoodItem(id);
  }

  /**
   * Remove highlight from a food item
   */
  async unhighlightFoodItem(id: string): Promise<FoodItem> {
    await this.findOneFoodItem(id);
    await this.foodItemRepository.update(id, { is_highlighted: false });
    return this.findOneFoodItem(id);
  }

  /**
   * Toggle highlight status of a food item
   */
  async toggleFoodItemHighlight(id: string): Promise<FoodItem> {
    const foodItem = await this.findOneFoodItem(id);
    const newHighlightStatus = !foodItem.is_highlighted;
    await this.foodItemRepository.update(id, {
      is_highlighted: newHighlightStatus,
    });
    return this.findOneFoodItem(id);
  }

  /**
   * Get detailed order information by order IDs
   */
  async getOrderDetails(orderIds: string[]): Promise<FoodOrder[]> {
    if (!orderIds || orderIds.length === 0) {
      throw new BadRequestException('Order IDs array cannot be empty');
    }

    const orders = await this.orderRepository
      .createQueryBuilder('food_order')
      .leftJoinAndSelect('food_order.food_court_table', 'food_court_table')
      .leftJoinAndSelect('food_order.merchant_orders', 'merchant_orders')
      .leftJoinAndSelect('merchant_orders.merchant', 'merchant')
      .leftJoinAndSelect('merchant_orders.order_items', 'order_items')
      .leftJoinAndSelect('order_items.food_item', 'food_item')
      .where('food_order.id IN (:...orderIds)', { orderIds })
      .orderBy('food_order.created_at', 'DESC')
      .addOrderBy('merchant_orders.created_at', 'ASC')
      .addOrderBy('order_items.created_at', 'ASC')
      .getMany();

    if (orders.length === 0) {
      throw new NotFoundException('No orders found with the provided IDs');
    }

    return orders;
  }

  /**
   * Get order by ID
   */
  async getOrderById(id: string): Promise<FoodOrder | null> {
    return this.orderRepository.findOne({
      where: { id },
    });
  }

  /**
   * Mark order as cancelled with reason and cancel all associated merchant orders
   */
  async markOrderAsCancelled(orderId: string, reason: string): Promise<void> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['merchant_orders'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    await this.orderRepository.update(orderId, {
      status: OrderStatus.CANCELLED,
      special_instructions: `${order.special_instructions || ''} - Order cancelled: ${reason}`,
    });

    // Cancel all associated merchant orders
    await this.cancelAllMerchantOrdersForOrder(orderId, reason);

    console.log(
      'Food order marked as cancelled and merchant orders cancelled',
      {
        orderId,
        reason,
        originalStatus: order.status,
        merchantOrderCount: order.merchant_orders?.length || 0,
      },
    );
  }

  /**
   * Cancel all merchant orders for a food order
   */
  async cancelAllMerchantOrdersForOrder(
    orderId: string,
    reason: string,
  ): Promise<void> {
    console.log('Cancelling all merchant orders for food order', {
      orderId,
      reason,
    });

    const result = await this.merchantOrderRepository.update(
      { food_order_id: orderId },
      { status: OrderStatus.CANCELLED },
    );

    // Create status history for the cancellation
    await this.createStatusHistory(
      orderId,
      'cancelled',
      `All merchant orders cancelled: ${reason}`,
    );

    console.log('Merchant orders cancelled successfully', {
      orderId,
      merchantOrdersCancelled: result.affected,
      reason,
    });
  }

  // Private helper methods for order creation

  private async generateCustomerId(): Promise<string> {
    try {
      const customerId = generateAlphanumericCode().toUpperCase();

      const order = await this.orderRepository.findOneBy({
        customer_id: customerId,
        status: OrderStatus.PENDING,
      });
      if (order) return await this.generateCustomerId();

      return customerId;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate a unique order number
   */
  private async generateOrderNumber(): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    // Find the last order for today
    const lastOrder = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.order_number LIKE :pattern', { pattern: `FC-${dateStr}-%` })
      .orderBy('order.order_number', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(
        lastOrder.order_number.split('-').pop() || '0',
        10,
      );
      sequence = lastSequence + 1;
    }

    return `FC-${dateStr}-${sequence.toString().padStart(4, '0')}`;
  }

  /**
   * Group order items by merchant
   */
  private groupItemsByMerchant(
    orderItems: { food_item_id: string; quantity: number }[],
    foodItems: FoodItem[],
  ): Map<string, { food_item_id: string; quantity: number }[]> {
    const merchantGroups = new Map<
      string,
      { food_item_id: string; quantity: number }[]
    >();

    orderItems.forEach((orderItem) => {
      const foodItem = foodItems.find(
        (item) => item.id === orderItem.food_item_id,
      );
      if (foodItem) {
        const merchantId = foodItem.merchant.id;
        if (!merchantGroups.has(merchantId)) {
          merchantGroups.set(merchantId, []);
        }
        merchantGroups.get(merchantId)!.push(orderItem);
      }
    });

    return merchantGroups;
  }

  /**
   * Calculate total amount for an order
   */
  private calculateTotalAmount(
    orderItems: { food_item_id: string; quantity: number }[],
    foodItems: FoodItem[],
  ): number {
    return orderItems.reduce((total, orderItem) => {
      const foodItem = foodItems.find(
        (item) => item.id === orderItem.food_item_id,
      );
      if (foodItem) {
        return total + foodItem.price * orderItem.quantity;
      }
      return total;
    }, 0);
  }

  /**
   * Create merchant orders and order items
   */
  private async createMerchantOrdersAndItems(
    foodOrder: FoodOrder,
    merchantGroups: Map<string, { food_item_id: string; quantity: number }[]>,
    orderItems: {
      food_item_id: string;
      quantity: number;
      special_instructions?: string;
    }[],
    foodItems: FoodItem[],
  ): Promise<void> {
    for (const [merchantId, items] of merchantGroups.entries()) {
      // Calculate subtotal for this merchant
      const subtotal = items.reduce((sum, item) => {
        const foodItem = foodItems.find((fi) => fi.id === item.food_item_id);
        return sum + (foodItem ? foodItem.price * item.quantity : 0);
      }, 0);

      // Generate merchant-specific order number
      const merchantOrderNumber = `M-${foodOrder.id.slice(0, 8)}-${merchantId.slice(
        0,
        4,
      )}`;

      // Create merchant order
      const merchantOrder = this.merchantOrderRepository.create({
        food_order_id: foodOrder.id,
        merchant_id: merchantId,
        merchant_order_number: merchantOrderNumber,
        subtotal_amount: subtotal,
        status: OrderStatus.PENDING,
      });

      const savedMerchantOrder =
        await this.merchantOrderRepository.save(merchantOrder);

      // Create order items for this merchant
      const orderItemsToCreate = items.map((item) => {
        const foodItem = foodItems.find((fi) => fi.id === item.food_item_id);
        const originalOrderItem = orderItems.find(
          (oi) => oi.food_item_id === item.food_item_id,
        );

        return this.orderItemRepository.create({
          merchant_order_id: savedMerchantOrder.id,
          food_item_id: item.food_item_id,
          quantity: item.quantity,
          unit_price: foodItem!.price,
          total_price: foodItem!.price * item.quantity,
          special_instructions: originalOrderItem?.special_instructions,
        });
      });

      await this.orderItemRepository.save(orderItemsToCreate);

      // Create status history for merchant order
      await this.createStatusHistory(
        foodOrder.id,
        'pending',
        `Merchant order created for ${savedMerchantOrder.merchant_order_number}`,
        savedMerchantOrder.id,
      );
    }
  }

  /**
   * Create status history record
   */
  private async createStatusHistory(
    foodOrderId: string,
    status: string,
    notes?: string,
    merchantOrderId?: string,
  ): Promise<void> {
    const statusHistory = this.statusHistoryRepository.create({
      food_order_id: foodOrderId,
      merchant_order_id: merchantOrderId,
      status,
      notes,
    });

    await this.statusHistoryRepository.save(statusHistory);
  }
}
