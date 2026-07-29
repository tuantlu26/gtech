import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BusOrder } from '../../booking/entities/bus-order.entity';
import { FoodOrder } from '../../food-court/entities/food-order.entity';
import {
  OrderQueryDto,
  OrderType,
  OrderStatus,
  PaymentStatus,
} from '../dto/order-query.dto';
import {
  UnifiedOrderDto,
  UnifiedOrderListResponseDto,
  OrderStatisticsDto,
  UnifiedOrderDetailDto,
} from '../dto/unified-order-response.dto';
import { NotFoundException } from '@nestjs/common';

/**
 * Service để quản lý tất cả các loại đơn hàng (bus + food) cho admin
 * Cung cấp view thống nhất và các thống kê tổng hợp
 */
@Injectable()
export class AdminOrdersService {
  private readonly logger = new Logger(AdminOrdersService.name);

  constructor(
    @InjectRepository(BusOrder)
    private readonly busOrderRepository: Repository<BusOrder>,
    @InjectRepository(FoodOrder)
    private readonly foodOrderRepository: Repository<FoodOrder>,
  ) {}

  /**
   * Lấy danh sách đơn hàng thống nhất với phân trang và lọc
   */
  async getUnifiedOrders(
    query: OrderQueryDto,
  ): Promise<UnifiedOrderListResponseDto> {
    const {
      page,
      limit,
      search,
      type,
      status,
      payment_status,
      date_from,
      date_to,
      sort_by,
      sort_order,
    } = query;

    this.logger.log('Fetching unified orders with filters', { query });

    // Tạo array để chứa kết quả từ cả 2 loại order
    let allOrders: UnifiedOrderDto[] = [];
    let totalCount = 0;

    // Nếu type là ALL hoặc BUS, lấy bus orders
    if (type === OrderType.ALL || type === OrderType.BUS) {
      const busOrders = await this.getBusOrders(query);
      allOrders = allOrders.concat(busOrders.orders);
      totalCount += busOrders.total;
    }

    // Nếu type là ALL hoặc FOOD, lấy food orders
    if (type === OrderType.ALL || type === OrderType.FOOD) {
      const foodOrders = await this.getFoodOrders(query);
      allOrders = allOrders.concat(foodOrders.orders);
      totalCount += foodOrders.total;
    }

    // Sắp xếp kết quả tổng hợp
    allOrders = this.sortUnifiedOrders(allOrders, sort_by, sort_order);

    // Apply pagination manually for unified results
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedOrders = allOrders.slice(startIndex, endIndex);

    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      orders: paginatedOrders,
      total: totalCount,
      page,
      limit,
      total_pages: totalPages,
      has_next_page: hasNextPage,
      has_prev_page: hasPrevPage,
    };
  }

  /**
   * Lấy bus orders với filtering
   */
  private async getBusOrders(
    query: OrderQueryDto,
  ): Promise<{ orders: UnifiedOrderDto[]; total: number }> {
    const queryBuilder = this.createBusOrderQuery(query);

    const [busOrders, total] = await queryBuilder.getManyAndCount();

    const unifiedOrders = busOrders.map((order) =>
      this.mapBusOrderToUnified(order),
    );

    return { orders: unifiedOrders, total };
  }

  /**
   * Lấy food orders với filtering
   */
  private async getFoodOrders(
    query: OrderQueryDto,
  ): Promise<{ orders: UnifiedOrderDto[]; total: number }> {
    const queryBuilder = this.createFoodOrderQuery(query);

    const [foodOrders, total] = await queryBuilder.getManyAndCount();

    const unifiedOrders = foodOrders.map((order) =>
      this.mapFoodOrderToUnified(order),
    );

    return { orders: unifiedOrders, total };
  }

  /**
   * Tạo query builder cho bus orders
   */
  private createBusOrderQuery(
    query: OrderQueryDto,
  ): SelectQueryBuilder<BusOrder> {
    const { search, status, payment_status, date_from, date_to } = query;

    const queryBuilder = this.busOrderRepository
      .createQueryBuilder('bus_order')
      .leftJoinAndSelect('bus_order.tickets', 'tickets')
      .leftJoinAndSelect('bus_order.user', 'user');

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        '(bus_order.order_number ILIKE :search OR bus_order.customer_name ILIKE :search OR bus_order.customer_phone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Apply status filter
    if (status) {
      queryBuilder.andWhere('bus_order.status = :status', { status });
    }

    // Apply payment status filter
    if (payment_status) {
      queryBuilder.andWhere('bus_order.payment_status = :payment_status', {
        payment_status,
      });
    }

    // Apply date range filter
    if (date_from) {
      queryBuilder.andWhere('bus_order.created_at >= :date_from', {
        date_from: new Date(date_from),
      });
    }
    if (date_to) {
      queryBuilder.andWhere('bus_order.created_at <= :date_to', {
        date_to: new Date(date_to),
      });
    }

    return queryBuilder;
  }

  /**
   * Tạo query builder cho food orders
   */
  private createFoodOrderQuery(
    query: OrderQueryDto,
  ): SelectQueryBuilder<FoodOrder> {
    const { search, status, payment_status, date_from, date_to } = query;

    const queryBuilder = this.foodOrderRepository
      .createQueryBuilder('food_order')
      .leftJoinAndSelect('food_order.food_court_table', 'table')
      .leftJoinAndSelect('food_order.merchant_orders', 'merchant_orders')
      .leftJoinAndSelect('merchant_orders.order_items', 'order_items')
      .leftJoinAndSelect('food_order.user', 'user');

    // Apply search filter - search by order number or user information
    if (search) {
      queryBuilder.andWhere(
        '(food_order.order_number ILIKE :search OR user.full_name ILIKE :search OR user.phone_number ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Apply status filter (map to food order status)
    if (status) {
      const foodStatus = this.mapStatusToFoodStatus(status);
      if (foodStatus) {
        queryBuilder.andWhere('food_order.status = :status', {
          status: foodStatus,
        });
      }
    }

    // Apply payment status filter
    if (payment_status) {
      queryBuilder.andWhere('food_order.payment_status = :payment_status', {
        payment_status,
      });
    }

    // Apply date range filter
    if (date_from) {
      queryBuilder.andWhere('food_order.created_at >= :date_from', {
        date_from: new Date(date_from),
      });
    }
    if (date_to) {
      queryBuilder.andWhere('food_order.created_at <= :date_to', {
        date_to: new Date(date_to),
      });
    }

    return queryBuilder;
  }

  /**
   * Map bus order entity sang unified format
   */
  private mapBusOrderToUnified(busOrder: BusOrder): UnifiedOrderDto {
    return {
      id: busOrder.id,
      order_number: busOrder.order_number,
      type: OrderType.BUS,
      status: this.mapBusStatusToUnified(busOrder.status),
      payment_status: this.mapPaymentStatusToUnified(busOrder.payment_status),
      customer_name: busOrder.customer_name,
      customer_phone: busOrder.customer_phone,
      customer_email: busOrder.customer_email,
      total_amount: busOrder.total_amount,
      payment_method: busOrder.payment_method,
      created_at: busOrder.created_at,
      updated_at: busOrder.updated_at,
      bus_details: {
        departure_date: 'N/A', // Will need to get from related data
        departure_location: 'N/A', // Will need to get from related data
        arrival_location: 'N/A', // Will need to get from related data
        bus_plate_number: 'N/A', // Will need to get from related data
        ticket_count: busOrder.tickets?.length || 0,
      },
    };
  }

  /**
   * Map food order entity sang unified format
   */
  private mapFoodOrderToUnified(foodOrder: FoodOrder): UnifiedOrderDto {
    const totalItems =
      foodOrder.merchant_orders?.reduce(
        (total, merchantOrder) =>
          total + (merchantOrder.order_items?.length || 0),
        0,
      ) || 0;

    return {
      id: foodOrder.id,
      order_number: foodOrder.order_number,
      type: OrderType.FOOD,
      status: this.mapFoodStatusToUnified(foodOrder.status),
      payment_status: this.mapPaymentStatusToUnified(foodOrder.payment_status),
      customer_name: foodOrder.user?.full_name || 'Anonymous',
      customer_phone: foodOrder.user?.phone_number || 'N/A',
      customer_email: foodOrder.user?.email || 'N/A',
      total_amount: foodOrder.total_amount,
      payment_method: foodOrder.payment_method || 'N/A',
      created_at: foodOrder.created_at,
      updated_at: foodOrder.updated_at,
      food_details: {
        table_number: foodOrder.food_court_table?.table_number || 'N/A',
        delivery_type: foodOrder.delivery_type,
        merchant_count: foodOrder.merchant_orders?.length || 0,
        item_count: totalItems,
      },
    };
  }

  /**
   * Sắp xếp unified orders
   */
  private sortUnifiedOrders(
    orders: UnifiedOrderDto[],
    sortBy: string = 'created_at',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ): UnifiedOrderDto[] {
    return orders.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortBy) {
        case 'order_number':
          aValue = a.order_number;
          bValue = b.order_number;
          break;
        case 'total_amount':
          aValue = a.total_amount;
          bValue = b.total_amount;
          break;
        case 'customer_name':
          aValue = a.customer_name;
          bValue = b.customer_name;
          break;
        default:
          aValue = a.created_at;
          bValue = b.created_at;
      }

      if (sortOrder === 'ASC') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }

  /**
   * Lấy thống kê tổng hợp của orders
   */
  async getOrderStatistics(): Promise<OrderStatisticsDto> {
    this.logger.log('Calculating order statistics');

    // Parallel queries for better performance
    const [busStats, foodStats, busRevenueStats, foodRevenueStats] =
      await Promise.all([
        this.getBusOrderStatistics(),
        this.getFoodOrderStatistics(),
        this.getBusRevenueStatistics(),
        this.getFoodRevenueStatistics(),
      ]);

    // Combine statistics
    const totalOrders = busStats.total + foodStats.total;
    const totalRevenue =
      busRevenueStats.total_revenue + foodRevenueStats.total_revenue;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      total: totalOrders,
      by_status: {
        pending: busStats.by_status.pending + foodStats.by_status.pending,
        confirmed: busStats.by_status.confirmed + foodStats.by_status.confirmed,
        cancelled: busStats.by_status.cancelled + foodStats.by_status.cancelled,
        completed: busStats.by_status.completed + foodStats.by_status.completed,
        failed: busStats.by_status.failed + foodStats.by_status.failed,
      },
      by_payment_status: {
        pending:
          busStats.by_payment_status.pending +
          foodStats.by_payment_status.pending,
        paid:
          busStats.by_payment_status.paid + foodStats.by_payment_status.paid,
        failed:
          busStats.by_payment_status.failed +
          foodStats.by_payment_status.failed,
        refunded:
          busStats.by_payment_status.refunded +
          foodStats.by_payment_status.refunded,
      },
      by_type: {
        bus: busStats.total,
        food: foodStats.total,
      },
      total_revenue: totalRevenue,
      avg_order_value: Math.round(avgOrderValue),
      orders_today: busStats.orders_today + foodStats.orders_today,
      orders_this_week: busStats.orders_this_week + foodStats.orders_this_week,
      orders_this_month:
        busStats.orders_this_month + foodStats.orders_this_month,
    };
  }

  /**
   * Lấy chi tiết đơn hàng theo ID (bus hoặc food)
   */
  async getOrderDetailById(orderId: string): Promise<UnifiedOrderDetailDto> {
    this.logger.log('Fetching order details by ID', { orderId });

    // Try to find bus order first
    const busOrder = await this.busOrderRepository
      .createQueryBuilder('bus_order')
      .leftJoinAndSelect('bus_order.tickets', 'tickets')
      .leftJoinAndSelect('bus_order.user', 'user')
      .where('bus_order.id = :orderId', { orderId })
      .getOne();

    if (busOrder) {
      this.logger.log('Found bus order', {
        orderId,
        orderNumber: busOrder.order_number,
      });
      return this.mapBusOrderToDetailedUnified(busOrder);
    }

    // Try to find food order
    const foodOrder = await this.foodOrderRepository
      .createQueryBuilder('food_order')
      .leftJoinAndSelect('food_order.food_court_table', 'food_court_table')
      .leftJoinAndSelect('food_order.merchant_orders', 'merchant_orders')
      .leftJoinAndSelect('merchant_orders.merchant', 'merchant')
      .leftJoinAndSelect('merchant_orders.order_items', 'order_items')
      .leftJoinAndSelect('order_items.food_item', 'food_item')
      .leftJoinAndSelect('food_item.images', 'food_images')
      .leftJoinAndSelect('merchant.cover_image', 'cover_image')
      .leftJoinAndSelect('merchant.logo_image', 'logo_image')
      .leftJoinAndSelect('food_order.user', 'user')
      .where('food_order.id = :orderId', { orderId })
      .getOne();

    if (foodOrder) {
      this.logger.log('Found food order', {
        orderId,
        orderNumber: foodOrder.order_number,
      });
      return this.mapFoodOrderToDetailedUnified(foodOrder);
    }

    // Order not found
    this.logger.warn('Order not found', { orderId });
    throw new NotFoundException(`Order with ID ${orderId} not found`);
  }

  /**
   * Map bus order entity sang detailed unified format
   */
  private mapBusOrderToDetailedUnified(
    busOrder: BusOrder,
  ): UnifiedOrderDetailDto {
    return {
      id: busOrder.id,
      order_number: busOrder.order_number,
      type: OrderType.BUS,
      status: this.mapBusStatusToUnified(busOrder.status),
      payment_status: this.mapPaymentStatusToUnified(busOrder.payment_status),
      customer_name: busOrder.customer_name,
      customer_phone: busOrder.customer_phone,
      customer_email: busOrder.customer_email,
      total_amount: busOrder.total_amount,
      payment_method: busOrder.payment_method,
      notes: busOrder.notes,
      created_at: busOrder.created_at,
      updated_at: busOrder.updated_at,
      raw_order_data: busOrder,
      bus_order_details: {
        external_order_id: busOrder.external_order_id,
        tickets: busOrder.tickets || [],
        payment_response_data: busOrder.payment_response_data,
        external_response_data: busOrder.external_response_data,
        user: busOrder.user,
      },
    };
  }

  /**
   * Map food order entity sang detailed unified format
   */
  private mapFoodOrderToDetailedUnified(
    foodOrder: FoodOrder,
  ): UnifiedOrderDetailDto {
    return {
      id: foodOrder.id,
      order_number: foodOrder.order_number,
      type: OrderType.FOOD,
      status: this.mapFoodStatusToUnified(foodOrder.status),
      payment_status: this.mapPaymentStatusToUnified(foodOrder.payment_status),
      customer_name: foodOrder.user?.full_name || 'Anonymous',
      customer_phone: foodOrder.user?.phone_number || 'N/A',
      customer_email: foodOrder.user?.email || 'N/A',
      total_amount: foodOrder.total_amount,
      payment_method: foodOrder.payment_method || 'N/A',
      notes: foodOrder.special_instructions,
      created_at: foodOrder.created_at,
      updated_at: foodOrder.updated_at,
      raw_order_data: foodOrder,
      food_order_details: {
        delivery_type: foodOrder.delivery_type,
        special_instructions: foodOrder.special_instructions,
        ordered_at: foodOrder.ordered_at,
        estimated_ready_at: foodOrder.estimated_ready_at,
        completed_at: foodOrder.completed_at,
        food_court_table: foodOrder.food_court_table,
        merchant_orders: foodOrder.merchant_orders || [],
        user: foodOrder.user,
      },
    };
  }

  // Helper methods for mapping statuses
  private mapBusStatusToUnified(busStatus: string): OrderStatus {
    const statusMap: Record<string, OrderStatus> = {
      pending: OrderStatus.PENDING,
      confirmed: OrderStatus.CONFIRMED,
      cancelled: OrderStatus.CANCELLED,
      completed: OrderStatus.COMPLETED,
      failed: OrderStatus.FAILED,
    };
    return statusMap[busStatus] || OrderStatus.PENDING;
  }

  private mapFoodStatusToUnified(foodStatus: string): OrderStatus {
    const statusMap: Record<string, OrderStatus> = {
      pending: OrderStatus.PENDING,
      confirmed: OrderStatus.CONFIRMED,
      preparing: OrderStatus.CONFIRMED,
      ready: OrderStatus.CONFIRMED,
      completed: OrderStatus.COMPLETED,
      cancelled: OrderStatus.CANCELLED,
    };
    return statusMap[foodStatus] || OrderStatus.PENDING;
  }

  private mapStatusToFoodStatus(unifiedStatus: OrderStatus): string | null {
    const statusMap: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'pending',
      [OrderStatus.CONFIRMED]: 'confirmed',
      [OrderStatus.CANCELLED]: 'cancelled',
      [OrderStatus.COMPLETED]: 'completed',
      [OrderStatus.FAILED]: 'cancelled',
    };
    return statusMap[unifiedStatus] || null;
  }

  private mapPaymentStatusToUnified(paymentStatus: string): PaymentStatus {
    const statusMap: Record<string, PaymentStatus> = {
      pending: PaymentStatus.PENDING,
      paid: PaymentStatus.PAID,
      failed: PaymentStatus.FAILED,
      refunded: PaymentStatus.REFUNDED,
    };
    return statusMap[paymentStatus] || PaymentStatus.PENDING;
  }

  // Statistical helper methods
  private async getBusOrderStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisWeek = new Date();
    thisWeek.setDate(today.getDate() - today.getDay());

    const thisMonth = new Date();
    thisMonth.setDate(1);

    const [
      total,
      statusCounts,
      paymentCounts,
      todayCount,
      weekCount,
      monthCount,
    ] = await Promise.all([
      this.busOrderRepository.count(),
      this.busOrderRepository
        .createQueryBuilder('bus_order')
        .select('bus_order.status, COUNT(*) as count')
        .groupBy('bus_order.status')
        .getRawMany(),
      this.busOrderRepository
        .createQueryBuilder('bus_order')
        .select('bus_order.payment_status, COUNT(*) as count')
        .groupBy('bus_order.payment_status')
        .getRawMany(),
      this.busOrderRepository.count({ where: { created_at: new Date(today) } }),
      this.busOrderRepository.count({
        where: { created_at: new Date(thisWeek) },
      }),
      this.busOrderRepository.count({
        where: { created_at: new Date(thisMonth) },
      }),
    ]);

    return {
      total,
      by_status: this.aggregateStatusCounts(statusCounts),
      by_payment_status: this.aggregatePaymentCounts(paymentCounts),
      orders_today: todayCount,
      orders_this_week: weekCount,
      orders_this_month: monthCount,
    };
  }

  private async getFoodOrderStatistics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisWeek = new Date();
    thisWeek.setDate(today.getDate() - today.getDay());

    const thisMonth = new Date();
    thisMonth.setDate(1);

    const [
      total,
      statusCounts,
      paymentCounts,
      todayCount,
      weekCount,
      monthCount,
    ] = await Promise.all([
      this.foodOrderRepository.count(),
      this.foodOrderRepository
        .createQueryBuilder('food_order')
        .select('food_order.status, COUNT(*) as count')
        .groupBy('food_order.status')
        .getRawMany(),
      this.foodOrderRepository
        .createQueryBuilder('food_order')
        .select('food_order.payment_status, COUNT(*) as count')
        .groupBy('food_order.payment_status')
        .getRawMany(),
      this.foodOrderRepository.count({
        where: { created_at: new Date(today) },
      }),
      this.foodOrderRepository.count({
        where: { created_at: new Date(thisWeek) },
      }),
      this.foodOrderRepository.count({
        where: { created_at: new Date(thisMonth) },
      }),
    ]);

    return {
      total,
      by_status: this.aggregateFoodStatusCounts(statusCounts),
      by_payment_status: this.aggregatePaymentCounts(paymentCounts),
      orders_today: todayCount,
      orders_this_week: weekCount,
      orders_this_month: monthCount,
    };
  }

  private async getBusRevenueStatistics() {
    const result = await this.busOrderRepository
      .createQueryBuilder('bus_order')
      .select('SUM(bus_order.total_amount)', 'total_revenue')
      .where('bus_order.payment_status = :status', { status: 'paid' })
      .getRawOne();

    return {
      total_revenue: parseFloat(result?.total_revenue || '0'),
    };
  }

  private async getFoodRevenueStatistics() {
    const result = await this.foodOrderRepository
      .createQueryBuilder('food_order')
      .select('SUM(food_order.total_amount)', 'total_revenue')
      .where('food_order.payment_status = :status', { status: 'paid' })
      .getRawOne();

    return {
      total_revenue: parseFloat(result?.total_revenue || '0'),
    };
  }

  private aggregateStatusCounts(statusCounts: any[]) {
    const counts = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
      failed: 0,
    };

    statusCounts.forEach((item) => {
      const status = this.mapBusStatusToUnified(item.status);
      counts[status] += parseInt(item.count);
    });

    return counts;
  }

  private aggregateFoodStatusCounts(statusCounts: any[]) {
    const counts = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
      failed: 0,
    };

    statusCounts.forEach((item) => {
      const status = this.mapFoodStatusToUnified(item.status);
      counts[status] += parseInt(item.count);
    });

    return counts;
  }

  private aggregatePaymentCounts(paymentCounts: any[]) {
    const counts = {
      pending: 0,
      paid: 0,
      failed: 0,
      refunded: 0,
    };

    paymentCounts.forEach((item) => {
      const paymentStatus = this.mapPaymentStatusToUnified(item.payment_status);
      counts[paymentStatus] += parseInt(item.count);
    });

    return counts;
  }
}
