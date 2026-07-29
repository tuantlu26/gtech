import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import {
  BusOrder,
  BusOrderStatus,
  PaymentStatus,
} from '../entities/bus-order.entity';
import { BusOrderAdminFiltersDto } from '../dto/bus-order-admin-filters.dto';
import {
  BusOrderAdminResponseDto,
  BusOrderStatsDto,
} from '../dto/bus-order-admin-response.dto';
import { BusOrderService } from './bus-order.service';

@Injectable()
export class BusOrderAdminService {
  private readonly logger = new Logger(BusOrderAdminService.name);

  constructor(
    @InjectRepository(BusOrder)
    private readonly busOrderRepository: Repository<BusOrder>,
    private readonly busOrderService: BusOrderService,
  ) {}

  /**
   * Get all orders with advanced filtering for admin
   */
  async getOrdersWithFilters(
    filters: BusOrderAdminFiltersDto,
  ): Promise<BusOrderAdminResponseDto> {
    const {
      page = 1,
      limit = 20,
      status,
      payment_status,
      payment_method,
      created_from,
      created_to,
      customer_name,
      customer_phone,
      order_number,
    } = filters;

    this.logger.log('Fetching orders with filters', { filters });

    const queryBuilder = this.createFilteredQuery({
      status,
      payment_status,
      payment_method,
      created_from,
      created_to,
      customer_name,
      customer_phone,
      order_number,
    });

    // Add pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Add sorting
    queryBuilder.orderBy('bus_order.created_at', 'DESC');

    // Execute query
    const [orders, total] = await queryBuilder.getManyAndCount();

    const mappedOrders = orders.map((order) =>
      this.busOrderService.mapToResponseDto(order),
    );

    return {
      orders: mappedOrders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get bus order statistics for admin dashboard
   */
  async getOrderStatistics(): Promise<BusOrderStatsDto> {
    this.logger.log('Calculating order statistics');

    const [
      totalOrders,
      pendingOrders,
      confirmedOrders,
      cancelledOrders,
      completedOrders,
      totalRevenue,
      confirmedRevenue,
      pendingRevenue,
    ] = await Promise.all([
      this.busOrderRepository.count(),
      this.busOrderRepository.count({
        where: { status: BusOrderStatus.PENDING },
      }),
      this.busOrderRepository.count({
        where: { status: BusOrderStatus.CONFIRMED },
      }),
      this.busOrderRepository.count({
        where: { status: BusOrderStatus.CANCELLED },
      }),
      this.busOrderRepository.count({
        where: { status: BusOrderStatus.COMPLETED },
      }),
      this.calculateTotalRevenue(),
      this.calculateRevenueByStatus(BusOrderStatus.CONFIRMED),
      this.calculateRevenueByPaymentStatus(PaymentStatus.PENDING),
    ]);

    return {
      total_orders: totalOrders,
      pending_orders: pendingOrders,
      confirmed_orders: confirmedOrders,
      cancelled_orders: cancelledOrders,
      completed_orders: completedOrders,
      total_revenue: totalRevenue,
      confirmed_revenue: confirmedRevenue,
      pending_revenue: pendingRevenue,
    };
  }

  /**
   * Get order by ID with all relations (admin view)
   */
  async getOrderByIdForAdmin(id: string) {
    this.logger.log(`Fetching order ${id} for admin`);

    const order = await this.busOrderRepository.findOne({
      where: { id },
      relations: ['tickets', 'user', 'departure_place', 'arrival_place'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return this.busOrderService.mapToResponseDto(order);
  }

  /**
   * Create filtered query builder
   */
  private createFilteredQuery(filters: {
    status?: BusOrderStatus;
    payment_status?: PaymentStatus;
    payment_method?: string;
    created_from?: string;
    created_to?: string;
    customer_name?: string;
    customer_phone?: string;
    order_number?: string;
  }): SelectQueryBuilder<BusOrder> {
    const queryBuilder = this.busOrderRepository
      .createQueryBuilder('bus_order')
      .leftJoinAndSelect('bus_order.tickets', 'tickets')
      .leftJoinAndSelect('bus_order.user', 'user')
      .leftJoinAndSelect('bus_order.departure_place', 'departure_place')
      .leftJoinAndSelect('bus_order.arrival_place', 'arrival_place');

    // Apply filters
    if (filters.status) {
      queryBuilder.andWhere('bus_order.status = :status', {
        status: filters.status,
      });
    }

    if (filters.payment_status) {
      queryBuilder.andWhere('bus_order.payment_status = :payment_status', {
        payment_status: filters.payment_status,
      });
    }

    if (filters.payment_method) {
      queryBuilder.andWhere('bus_order.payment_method = :payment_method', {
        payment_method: filters.payment_method,
      });
    }

    if (filters.created_from) {
      queryBuilder.andWhere('bus_order.created_at >= :created_from', {
        created_from: new Date(filters.created_from),
      });
    }

    if (filters.created_to) {
      queryBuilder.andWhere('bus_order.created_at <= :created_to', {
        created_to: new Date(filters.created_to + ' 23:59:59'),
      });
    }

    if (filters.customer_name) {
      queryBuilder.andWhere(
        'LOWER(bus_order.customer_name) LIKE LOWER(:customer_name)',
        {
          customer_name: `%${filters.customer_name}%`,
        },
      );
    }

    if (filters.customer_phone) {
      queryBuilder.andWhere('bus_order.customer_phone LIKE :customer_phone', {
        customer_phone: `%${filters.customer_phone}%`,
      });
    }

    if (filters.order_number) {
      queryBuilder.andWhere('bus_order.order_number LIKE :order_number', {
        order_number: `%${filters.order_number}%`,
      });
    }

    return queryBuilder;
  }

  /**
   * Calculate total revenue from all orders
   */
  private async calculateTotalRevenue(): Promise<number> {
    const result = await this.busOrderRepository
      .createQueryBuilder('bus_order')
      .select('SUM(bus_order.total_amount)', 'total')
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  /**
   * Calculate revenue by order status
   */
  private async calculateRevenueByStatus(
    status: BusOrderStatus,
  ): Promise<number> {
    const result = await this.busOrderRepository
      .createQueryBuilder('bus_order')
      .select('SUM(bus_order.total_amount)', 'total')
      .where('bus_order.status = :status', { status })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  /**
   * Calculate revenue by payment status
   */
  private async calculateRevenueByPaymentStatus(
    paymentStatus: PaymentStatus,
  ): Promise<number> {
    const result = await this.busOrderRepository
      .createQueryBuilder('bus_order')
      .select('SUM(bus_order.total_amount)', 'total')
      .where('bus_order.payment_status = :paymentStatus', { paymentStatus })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }
}
