import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions, MoreThanOrEqual } from 'typeorm';
import { Merchant } from '../entities/merchant.entity';
import { FoodItem } from '../entities/food-item.entity';
import { MerchantOrder } from '../entities/merchant-order.entity';
import { CreateMerchantDto } from '../dto/create-merchant.dto';
import { UpdateMerchantDto } from '../dto/update-merchant.dto';
import { MerchantAdminFiltersDto } from '../dto/merchant-admin-filters.dto';
import {
  MerchantAdminListResponseDto,
  MerchantStatisticsDto,
} from '../dto/merchant-admin-response.dto';
import {
  FileService,
  ImageProcessingOptions,
  UploadedImage,
} from '../../shared/services/file.service';

@Injectable()
export class MerchantAdminService {
  private readonly logger = new Logger(MerchantAdminService.name);

  constructor(
    @InjectRepository(Merchant)
    private readonly merchantRepository: Repository<Merchant>,
    @InjectRepository(FoodItem)
    private readonly foodItemRepository: Repository<FoodItem>,
    @InjectRepository(MerchantOrder)
    private readonly merchantOrderRepository: Repository<MerchantOrder>,
    private readonly fileService: FileService,
  ) {}

  /**
   * Get all merchants with filtering and pagination
   */
  async getAllMerchants(
    filters: MerchantAdminFiltersDto,
  ): Promise<MerchantAdminListResponseDto> {
    const {
      page = 1,
      limit = 10,
      name,
      contact_email,
      is_active,
      sort_by = 'display_order',
      sort_order = 'asc',
    } = filters;

    const queryOptions: FindManyOptions<Merchant> = {
      where: {},
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sort_by]: sort_order.toUpperCase() as 'ASC' | 'DESC',
      },
    };

    // Apply filters
    if (name) {
      queryOptions.where = { ...queryOptions.where, name: Like(`%${name}%`) };
    }

    if (contact_email) {
      queryOptions.where = {
        ...queryOptions.where,
        contact_email: Like(`%${contact_email}%`),
      };
    }

    if (is_active !== undefined) {
      queryOptions.where = { ...queryOptions.where, is_active };
    }

    const [merchants, total] =
      await this.merchantRepository.findAndCount(queryOptions);
    const pages = Math.ceil(total / limit);

    this.logger.log(
      `Retrieved ${merchants.length} merchants out of ${total} total`,
    );

    return {
      merchants,
      total,
      page,
      limit,
      pages,
    };
  }

  /**
   * Get merchant by ID
   */
  async getMerchantById(id: string): Promise<Merchant> {
    const merchant = await this.merchantRepository.findOne({
      where: { id },
      relations: ['food_items'],
    });

    if (!merchant) {
      throw new NotFoundException(`Merchant with ID ${id} not found`);
    }

    this.logger.log(`Retrieved merchant: ${merchant.name}`);
    return merchant;
  }

  /**
   * Create a new merchant
   */
  async createMerchant(
    createMerchantDto: CreateMerchantDto,
  ): Promise<Merchant> {
    // Check if merchant with same name already exists
    const existingMerchant = await this.merchantRepository.findOne({
      where: { name: createMerchantDto.name },
    });

    if (existingMerchant) {
      throw new ConflictException(
        `Merchant with name '${createMerchantDto.name}' already exists`,
      );
    }

    // Validate operating hours if provided
    if (
      createMerchantDto.operating_hours_start &&
      createMerchantDto.operating_hours_end
    ) {
      this.validateOperatingHours(
        createMerchantDto.operating_hours_start,
        createMerchantDto.operating_hours_end,
      );
    }

    const merchant = this.merchantRepository.create(createMerchantDto);
    const savedMerchant = await this.merchantRepository.save(merchant);

    this.logger.log(
      `Created merchant: ${savedMerchant.name} (ID: ${savedMerchant.id})`,
    );
    return savedMerchant;
  }

  /**
   * Update an existing merchant
   */
  async updateMerchant(
    id: string,
    updateMerchantDto: UpdateMerchantDto,
  ): Promise<Merchant> {
    const merchant = await this.getMerchantById(id);

    // Check if updating name and name already exists for another merchant
    if (updateMerchantDto.name && updateMerchantDto.name !== merchant.name) {
      const existingMerchant = await this.merchantRepository.findOne({
        where: { name: updateMerchantDto.name },
      });

      if (existingMerchant && existingMerchant.id !== id) {
        throw new ConflictException(
          `Merchant with name '${updateMerchantDto.name}' already exists`,
        );
      }
    }

    // Validate operating hours if provided
    const startTime =
      updateMerchantDto.operating_hours_start || merchant.operating_hours_start;
    const endTime =
      updateMerchantDto.operating_hours_end || merchant.operating_hours_end;

    if (startTime && endTime) {
      this.validateOperatingHours(startTime, endTime);
    }

    // Update merchant
    Object.assign(merchant, updateMerchantDto);
    const updatedMerchant = await this.merchantRepository.save(merchant);

    this.logger.log(
      `Updated merchant: ${updatedMerchant.name} (ID: ${updatedMerchant.id})`,
    );
    return updatedMerchant;
  }

  /**
   * Delete a merchant (soft delete by setting is_active to false)
   */
  async deleteMerchant(id: string): Promise<void> {
    const merchant = await this.getMerchantById(id);

    // Check if merchant has active food items
    const activeFoodItemsCount = await this.foodItemRepository.count({
      where: { merchant_id: id, is_available: true },
    });

    if (activeFoodItemsCount > 0) {
      throw new BadRequestException(
        `Cannot delete merchant '${merchant.name}' as it has ${activeFoodItemsCount} active food items. Please deactivate all food items first.`,
      );
    }

    // Check if merchant has pending orders
    const pendingOrdersCount = await this.merchantOrderRepository.count({
      where: {
        merchant_id: id,
        status: 'pending' as any,
      },
    });

    if (pendingOrdersCount > 0) {
      throw new BadRequestException(
        `Cannot delete merchant '${merchant.name}' as it has ${pendingOrdersCount} pending orders. Please wait for all orders to be completed.`,
      );
    }

    // Soft delete by setting is_active to false
    merchant.is_active = false;
    await this.merchantRepository.save(merchant);

    this.logger.log(
      `Deleted (deactivated) merchant: ${merchant.name} (ID: ${merchant.id})`,
    );
  }

  /**
   * Toggle merchant active status
   */
  async toggleMerchantStatus(id: string, isActive: boolean): Promise<Merchant> {
    const merchant = await this.getMerchantById(id);

    merchant.is_active = isActive;
    const updatedMerchant = await this.merchantRepository.save(merchant);

    this.logger.log(
      `${isActive ? 'Activated' : 'Deactivated'} merchant: ${merchant.name} (ID: ${merchant.id})`,
    );
    return updatedMerchant;
  }

  /**
   * Update merchant display orders
   */
  async updateDisplayOrders(
    orderUpdates: { id: string; display_order: number }[],
  ): Promise<void> {
    const merchants = await this.merchantRepository.findByIds(
      orderUpdates.map((update) => update.id),
    );

    if (merchants.length !== orderUpdates.length) {
      throw new BadRequestException('Some merchants were not found');
    }

    // Update display orders
    for (const update of orderUpdates) {
      const merchant = merchants.find((m) => m.id === update.id);
      if (merchant) {
        merchant.display_order = update.display_order;
      }
    }

    await this.merchantRepository.save(merchants);
    this.logger.log(`Updated display orders for ${merchants.length} merchants`);
  }

  /**
   * Get merchant statistics
   */
  async getMerchantStatistics(): Promise<MerchantStatisticsDto> {
    const total = await this.merchantRepository.count();
    const active = await this.merchantRepository.count({
      where: { is_active: true },
    });
    const inactive = total - active;

    const totalFoodItems = await this.foodItemRepository.count();

    // Get today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const ordersToday = await this.merchantOrderRepository.count({
      where: {
        created_at: MoreThanOrEqual(today),
      },
    });

    // Get today's revenue
    const revenueResult = await this.merchantOrderRepository
      .createQueryBuilder('merchant_order')
      .select(
        'COALESCE(SUM(merchant_order.subtotal_amount), 0)',
        'total_revenue',
      )
      .where('merchant_order.created_at >= :today', { today })
      .andWhere('merchant_order.created_at < :tomorrow', { tomorrow })
      .andWhere('merchant_order.status != :cancelled', {
        cancelled: 'cancelled',
      })
      .getRawOne();

    const revenueToday = parseFloat(revenueResult?.total_revenue || '0');

    // Get orders by merchant this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const ordersByMerchant = await this.merchantOrderRepository
      .createQueryBuilder('merchant_order')
      .leftJoin('merchant_order.merchant', 'merchant')
      .select('merchant.name', 'merchant_name')
      .addSelect('COUNT(merchant_order.id)', 'order_count')
      .where('merchant_order.created_at >= :thisMonth', { thisMonth })
      .groupBy('merchant.id, merchant.name')
      .orderBy('order_count', 'DESC')
      .getRawMany();

    const ordersByMerchantThisMonth: Record<string, number> = {};
    ordersByMerchant.forEach((row) => {
      ordersByMerchantThisMonth[row.merchant_name] = parseInt(
        row.order_count,
        10,
      );
    });

    this.logger.log('Retrieved merchant statistics');

    return {
      total,
      active,
      inactive,
      total_food_items: totalFoodItems,
      orders_today: ordersToday,
      revenue_today: revenueToday,
      orders_by_merchant_this_month: ordersByMerchantThisMonth,
    };
  }

  /**
   * Get merchant performance report
   */
  async getMerchantPerformanceReport(
    merchantId: string,
    days: number = 30,
  ): Promise<any> {
    const merchant = await this.getMerchantById(merchantId);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // Get order statistics
    const orderStats = await this.merchantOrderRepository
      .createQueryBuilder('merchant_order')
      .select([
        'COUNT(merchant_order.id) as total_orders',
        "COUNT(CASE WHEN merchant_order.status = 'completed' THEN 1 END) as completed_orders",
        "COUNT(CASE WHEN merchant_order.status = 'cancelled' THEN 1 END) as cancelled_orders",
        "COALESCE(SUM(CASE WHEN merchant_order.status != 'cancelled' THEN merchant_order.subtotal_amount ELSE 0 END), 0) as total_revenue",
        "COALESCE(AVG(CASE WHEN merchant_order.status != 'cancelled' THEN merchant_order.subtotal_amount END), 0) as avg_order_value",
      ])
      .where('merchant_order.merchant_id = :merchantId', { merchantId })
      .andWhere('merchant_order.created_at >= :startDate', { startDate })
      .getRawOne();

    // Get daily order counts
    const dailyOrders = await this.merchantOrderRepository
      .createQueryBuilder('merchant_order')
      .select([
        'DATE(merchant_order.created_at) as order_date',
        'COUNT(merchant_order.id) as order_count',
        'COALESCE(SUM(merchant_order.subtotal_amount), 0) as daily_revenue',
      ])
      .where('merchant_order.merchant_id = :merchantId', { merchantId })
      .andWhere('merchant_order.created_at >= :startDate', { startDate })
      .andWhere('merchant_order.status != :cancelled', {
        cancelled: 'cancelled',
      })
      .groupBy('DATE(merchant_order.created_at)')
      .orderBy('order_date', 'ASC')
      .getRawMany();

    this.logger.log(
      `Generated performance report for merchant: ${merchant.name}`,
    );

    return {
      merchant: {
        id: merchant.id,
        name: merchant.name,
        is_active: merchant.is_active,
      },
      period: `Last ${days} days`,
      statistics: {
        total_orders: parseInt(orderStats.total_orders, 10),
        completed_orders: parseInt(orderStats.completed_orders, 10),
        cancelled_orders: parseInt(orderStats.cancelled_orders, 10),
        completion_rate: parseFloat(
          (
            (parseInt(orderStats.completed_orders, 10) /
              Math.max(parseInt(orderStats.total_orders, 10), 1)) *
            100
          ).toFixed(2),
        ),
        total_revenue: parseFloat(orderStats.total_revenue),
        average_order_value: parseFloat(orderStats.avg_order_value),
      },
      daily_data: dailyOrders.map((row) => ({
        date: row.order_date,
        order_count: parseInt(row.order_count, 10),
        revenue: parseFloat(row.daily_revenue),
      })),
    };
  }

  /**
   * Validate operating hours format and logic
   */
  private validateOperatingHours(startTime: string, endTime: string): void {
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;

    if (!timeRegex.test(startTime)) {
      throw new BadRequestException(
        'Invalid operating hours start time format. Use HH:mm:ss',
      );
    }

    if (!timeRegex.test(endTime)) {
      throw new BadRequestException(
        'Invalid operating hours end time format. Use HH:mm:ss',
      );
    }

    const [startHour, startMin, startSec] = startTime.split(':').map(Number);
    const [endHour, endMin, endSec] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin + startSec / 60;
    const endMinutes = endHour * 60 + endMin + endSec / 60;

    if (startMinutes >= endMinutes) {
      throw new BadRequestException(
        'Operating hours start time must be before end time',
      );
    }
  }

  /**
   * Upload cover image for a merchant
   */
  async uploadCoverImage(
    merchantId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const merchant = await this.getMerchantById(merchantId);

    // Validate the image file
    this.fileService.validateImageFile(file);

    try {
      // Delete existing cover image if exists
      if (merchant.cover_image) {
        this.logger.log(
          `Deleting existing cover image for merchant: ${merchant.name}`,
        );
        await this.fileService.deleteImage(
          merchant.cover_image.id,
          `merchants/${merchantId}/cover`,
        );
      }

      // Upload the new cover image
      const uploadedImage = await this.fileService.uploadImage(
        file,
        `merchants/${merchantId}/cover`,
        options,
      );

      // Update the merchant entity with the new image
      await this.merchantRepository.update(merchantId, {
        cover_image: uploadedImage,
      });

      this.logger.log(
        `Successfully uploaded cover image for merchant: ${merchant.name} (ID: ${merchantId})`,
      );
      return uploadedImage;
    } catch (error) {
      this.logger.error(
        `Failed to upload cover image for merchant ${merchantId}: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to upload cover image: ${error.message}`,
      );
    }
  }

  /**
   * Delete merchant cover image
   */
  async deleteCoverImage(merchantId: string): Promise<void> {
    const merchant = await this.getMerchantById(merchantId);

    if (!merchant.cover_image) {
      throw new NotFoundException('No cover image found for this merchant');
    }

    try {
      await this.fileService.deleteImage(
        merchant.cover_image.id,
        `merchants/${merchantId}/cover`,
      );
      await this.merchantRepository.update(merchantId, { cover_image: null });

      this.logger.log(
        `Successfully deleted cover image for merchant: ${merchant.name} (ID: ${merchantId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to delete cover image for merchant ${merchantId}: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to delete cover image: ${error.message}`,
      );
    }
  }

  /**
   * Upload logo image for a merchant
   */
  async uploadLogoImage(
    merchantId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const merchant = await this.getMerchantById(merchantId);

    // Validate the image file
    this.fileService.validateImageFile(file);

    try {
      // Delete existing logo image if exists
      if (merchant.logo_image) {
        this.logger.log(
          `Deleting existing logo image for merchant: ${merchant.name}`,
        );
        await this.fileService.deleteImage(
          merchant.logo_image.id,
          `merchants/${merchantId}/logo`,
        );
      }

      // Upload the new logo image
      const uploadedImage = await this.fileService.uploadImage(
        file,
        `merchants/${merchantId}/logo`,
        options,
      );

      // Update the merchant entity with the new image
      await this.merchantRepository.update(merchantId, {
        logo_image: uploadedImage,
      });

      this.logger.log(
        `Successfully uploaded logo image for merchant: ${merchant.name} (ID: ${merchantId})`,
      );
      return uploadedImage;
    } catch (error) {
      this.logger.error(
        `Failed to upload logo image for merchant ${merchantId}: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to upload logo image: ${error.message}`,
      );
    }
  }

  /**
   * Delete merchant logo image
   */
  async deleteLogoImage(merchantId: string): Promise<void> {
    const merchant = await this.getMerchantById(merchantId);

    if (!merchant.logo_image) {
      throw new NotFoundException('No logo image found for this merchant');
    }

    try {
      await this.fileService.deleteImage(
        merchant.logo_image.id,
        `merchants/${merchantId}/logo`,
      );
      await this.merchantRepository.update(merchantId, { logo_image: null });

      this.logger.log(
        `Successfully deleted logo image for merchant: ${merchant.name} (ID: ${merchantId})`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to delete logo image for merchant ${merchantId}: ${error.message}`,
        error.stack,
      );
      throw new BadRequestException(
        `Failed to delete logo image: ${error.message}`,
      );
    }
  }
}
