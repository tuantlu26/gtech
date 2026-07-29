import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import {
  FoodOrder,
  OrderStatus,
  PaymentStatus,
} from '../entities/food-order.entity';
import { MerchantOrder } from '../entities/merchant-order.entity';
import { OrderStatusHistory } from '../entities/order-status-history.entity';
import { FoodOrderFiltersDto } from '../dto/food-order-filters.dto';
import {
  UpdateFoodOrderStatusDto,
  UpdateFoodOrderPaymentStatusDto,
} from '../dto/update-food-order-status.dto';

export interface FoodOrderStatistics {
  total: number;
  by_status: Record<OrderStatus, number>;
  by_payment_status: Record<PaymentStatus, number>;
  total_revenue: number;
  avg_order_value: number;
  orders_today: number;
  orders_this_month: number;
  orders_this_week: number;
  top_tables: Array<{
    table_id: string;
    table_number: string;
    order_count: number;
    total_revenue: number;
  }>;
}

export interface PaginatedFoodOrders {
  orders: FoodOrder[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/**
 * Service for admin food order management operations
 */
@Injectable()
export class FoodOrderAdminService {
  private readonly logger = new Logger(FoodOrderAdminService.name);

  constructor(
    @InjectRepository(FoodOrder)
    private readonly orderRepository: Repository<FoodOrder>,
    @InjectRepository(MerchantOrder)
    private readonly merchantOrderRepository: Repository<MerchantOrder>,
    @InjectRepository(OrderStatusHistory)
    private readonly statusHistoryRepository: Repository<OrderStatusHistory>,
  ) {}

  /**
   * Get all food orders with advanced filtering and pagination
   */
  async getAllOrders(
    filters: FoodOrderFiltersDto,
  ): Promise<PaginatedFoodOrders> {
    const queryBuilder = this.createOrderQueryBuilder();

    this.applyFilters(queryBuilder, filters);
    this.applySorting(queryBuilder, filters);

    const total = await queryBuilder.getCount();

    const orders = await queryBuilder
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit)
      .getMany();

    const pages = Math.ceil(total / filters.limit);

    return {
      orders,
      total,
      page: filters.page,
      limit: filters.limit,
      pages,
    };
  }

  /**
   * Get comprehensive order statistics
   */
  async getOrderStatistics(): Promise<FoodOrderStatistics> {
    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      total,
      statusCounts,
      paymentStatusCounts,
      totalRevenue,
      ordersToday,
      ordersThisWeek,
      ordersThisMonth,
      topTables,
    ] = await Promise.all([
      this.orderRepository.count(),
      this.getOrderCountsByStatus(),
      this.getOrderCountsByPaymentStatus(),
      this.getTotalRevenue(),
      this.getOrdersCount(startOfDay),
      this.getOrdersCount(startOfWeek),
      this.getOrdersCount(startOfMonth),
      this.getTopTables(),
    ]);

    const avgOrderValue = total > 0 ? totalRevenue / total : 0;

    return {
      total,
      by_status: statusCounts,
      by_payment_status: paymentStatusCounts,
      total_revenue: totalRevenue,
      avg_order_value: avgOrderValue,
      orders_today: ordersToday,
      orders_this_week: ordersThisWeek,
      orders_this_month: ordersThisMonth,
      top_tables: topTables,
    };
  }

  /**
   * Get a specific food order by ID
   */
  async getOrderById(id: string): Promise<FoodOrder> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: [
        'food_court_table',
        'merchant_orders',
        'merchant_orders.merchant',
        'merchant_orders.order_items',
        'merchant_orders.order_items.food_item',
        'merchant_orders.order_items.food_item.merchant',
        'status_history',
      ],
    });

    if (!order) {
      throw new NotFoundException(`Food order with ID ${id} not found`);
    }

    return order;
  }

  /**
   * Update food order status
   */
  async updateOrderStatus(
    id: string,
    updateStatusDto: UpdateFoodOrderStatusDto,
  ): Promise<FoodOrder> {
    const order = await this.getOrderById(id);

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Cannot update status of cancelled order');
    }

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot update status of completed order');
    }

    this.validateStatusTransition(order.status, updateStatusDto.status);

    const updateData: Partial<FoodOrder> = {
      status: updateStatusDto.status,
    };

    if (updateStatusDto.estimated_ready_at) {
      updateData.estimated_ready_at = new Date(
        updateStatusDto.estimated_ready_at,
      );
    }

    if (updateStatusDto.status === OrderStatus.COMPLETED) {
      updateData.completed_at = new Date();
    }

    await this.orderRepository.update(id, updateData);
    await this.createStatusHistory(
      id,
      updateStatusDto.status,
      updateStatusDto.reason || 'Status updated by admin',
    );

    return this.getOrderById(id);
  }

  /**
   * Update food order payment status
   */
  async updatePaymentStatus(
    id: string,
    updatePaymentStatusDto: UpdateFoodOrderPaymentStatusDto,
  ): Promise<FoodOrder> {
    const order = await this.getOrderById(id);

    if (order.payment_status === PaymentStatus.REFUNDED) {
      throw new BadRequestException(
        'Cannot update payment status of refunded order',
      );
    }

    await this.orderRepository.update(id, {
      payment_status: updatePaymentStatusDto.payment_status,
    });

    await this.createStatusHistory(
      id,
      order.status,
      updatePaymentStatusDto.reason || 'Payment status updated by admin',
    );

    return this.getOrderById(id);
  }

  /**
   * Cancel a food order
   */
  async cancelOrder(id: string, reason?: string): Promise<FoodOrder> {
    const order = await this.getOrderById(id);

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Order is already cancelled');
    }

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed order');
    }

    await this.orderRepository.update(id, {
      status: OrderStatus.CANCELLED,
    });

    await this.createStatusHistory(
      id,
      OrderStatus.CANCELLED,
      reason || 'Order cancelled by admin',
    );

    return this.getOrderById(id);
  }

  /**
   * Delete a food order (only for cancelled orders or very recent orders)
   */
  async deleteOrder(id: string): Promise<void> {
    const order = await this.getOrderById(id);

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const canDelete =
      order.status === OrderStatus.CANCELLED ||
      (order.status === OrderStatus.PENDING && order.created_at > oneHourAgo);

    if (!canDelete) {
      throw new BadRequestException(
        'Can only delete cancelled orders or pending orders created within the last hour',
      );
    }

    await this.orderRepository.delete(id);
    this.logger.log(`Food order ${id} deleted by admin`);
  }

  /**
   * Create order query builder with basic relations
   */
  private createOrderQueryBuilder(): SelectQueryBuilder<FoodOrder> {
    return this.orderRepository
      .createQueryBuilder('food_order')
      .leftJoinAndSelect('food_order.food_court_table', 'food_court_table')
      .leftJoinAndSelect('food_order.merchant_orders', 'merchant_orders')
      .leftJoinAndSelect('merchant_orders.merchant', 'merchant');
  }

  /**
   * Apply filters to query builder
   */
  private applyFilters(
    queryBuilder: SelectQueryBuilder<FoodOrder>,
    filters: FoodOrderFiltersDto,
  ): void {
    if (filters.search) {
      queryBuilder.andWhere(
        '(food_order.order_number ILIKE :search OR food_order.special_instructions ILIKE :search OR food_court_table.table_number ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.status) {
      queryBuilder.andWhere('food_order.status = :status', {
        status: filters.status,
      });
    }

    if (filters.payment_status) {
      queryBuilder.andWhere('food_order.payment_status = :paymentStatus', {
        paymentStatus: filters.payment_status,
      });
    }

    if (filters.payment_method) {
      queryBuilder.andWhere('food_order.payment_method = :paymentMethod', {
        paymentMethod: filters.payment_method,
      });
    }

    if (filters.delivery_type) {
      queryBuilder.andWhere('food_order.delivery_type = :deliveryType', {
        deliveryType: filters.delivery_type,
      });
    }

    if (filters.table_id) {
      queryBuilder.andWhere('food_order.food_court_table_id = :tableId', {
        tableId: filters.table_id,
      });
    }

    if (filters.date_from) {
      queryBuilder.andWhere('food_order.created_at >= :dateFrom', {
        dateFrom: new Date(filters.date_from),
      });
    }

    if (filters.date_to) {
      const dateTo = new Date(filters.date_to);
      dateTo.setHours(23, 59, 59, 999);
      queryBuilder.andWhere('food_order.created_at <= :dateTo', { dateTo });
    }

    if (filters.min_amount) {
      queryBuilder.andWhere('food_order.total_amount >= :minAmount', {
        minAmount: filters.min_amount,
      });
    }

    if (filters.max_amount) {
      queryBuilder.andWhere('food_order.total_amount <= :maxAmount', {
        maxAmount: filters.max_amount,
      });
    }
  }

  /**
   * Apply sorting to query builder
   */
  private applySorting(
    queryBuilder: SelectQueryBuilder<FoodOrder>,
    filters: FoodOrderFiltersDto,
  ): void {
    const validSortFields = [
      'created_at',
      'ordered_at',
      'total_amount',
      'order_number',
    ];
    const sortBy = validSortFields.includes(filters.sort_by)
      ? `food_order.${filters.sort_by}`
      : 'food_order.created_at';

    queryBuilder.orderBy(sortBy, filters.sort_order);
  }

  /**
   * Get order counts by status
   */
  private async getOrderCountsByStatus(): Promise<Record<OrderStatus, number>> {
    const results = await this.orderRepository
      .createQueryBuilder('food_order')
      .select('food_order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('food_order.status')
      .getRawMany();

    const counts = {} as Record<OrderStatus, number>;
    Object.values(OrderStatus).forEach((status) => {
      counts[status] = 0;
    });

    results.forEach((result) => {
      counts[result.status] = parseInt(result.count, 10);
    });

    return counts;
  }

  /**
   * Get order counts by payment status
   */
  private async getOrderCountsByPaymentStatus(): Promise<
    Record<PaymentStatus, number>
  > {
    const results = await this.orderRepository
      .createQueryBuilder('food_order')
      .select('food_order.payment_status', 'payment_status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('food_order.payment_status')
      .getRawMany();

    const counts = {} as Record<PaymentStatus, number>;
    Object.values(PaymentStatus).forEach((status) => {
      counts[status] = 0;
    });

    results.forEach((result) => {
      counts[result.payment_status] = parseInt(result.count, 10);
    });

    return counts;
  }

  /**
   * Get total revenue from all orders
   */
  private async getTotalRevenue(): Promise<number> {
    const result = await this.orderRepository
      .createQueryBuilder('food_order')
      .select('SUM(food_order.total_amount)', 'total')
      .where('food_order.payment_status = :status', {
        status: PaymentStatus.PAID,
      })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  /**
   * Get order count from a specific date
   */
  private async getOrdersCount(fromDate: Date): Promise<number> {
    return this.orderRepository
      .createQueryBuilder('food_order')
      .where('food_order.created_at >= :fromDate', { fromDate })
      .getCount();
  }

  /**
   * Get top performing tables
   */
  private async getTopTables(): Promise<
    Array<{
      table_id: string;
      table_number: string;
      order_count: number;
      total_revenue: number;
    }>
  > {
    const results = await this.orderRepository
      .createQueryBuilder('food_order')
      .leftJoin('food_order.food_court_table', 'food_court_table')
      .select('food_court_table.id', 'table_id')
      .addSelect('food_court_table.table_number', 'table_number')
      .addSelect('COUNT(food_order.id)', 'order_count')
      .addSelect('SUM(food_order.total_amount)', 'total_revenue')
      .where('food_court_table.id IS NOT NULL')
      .andWhere('food_order.payment_status = :status', {
        status: PaymentStatus.PAID,
      })
      .groupBy('food_court_table.id, food_court_table.table_number')
      .orderBy('COUNT(food_order.id)', 'DESC')
      .limit(10)
      .getRawMany();

    return results.map((result) => ({
      table_id: result.table_id,
      table_number: result.table_number,
      order_count: parseInt(result.order_count, 10),
      total_revenue: parseFloat(result.total_revenue) || 0,
    }));
  }

  /**
   * Validate status transition
   */
  private validateStatusTransition(
    currentStatus: OrderStatus,
    newStatus: OrderStatus,
  ): void {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
      [OrderStatus.READY]: [OrderStatus.COMPLETED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  /**
   * Create status history entry
   */
  private async createStatusHistory(
    orderId: string,
    status: OrderStatus,
    notes?: string,
    merchantOrderId?: string,
  ): Promise<void> {
    const statusHistory = this.statusHistoryRepository.create({
      food_order_id: orderId,
      merchant_order_id: merchantOrderId,
      status,
      notes,
    });

    await this.statusHistoryRepository.save(statusHistory);
  }
}
