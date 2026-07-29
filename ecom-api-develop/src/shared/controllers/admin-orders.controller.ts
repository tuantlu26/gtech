import {
  Controller,
  Get,
  Query,
  UseGuards,
  Logger,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { AdminRoles } from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import { AdminOrdersService } from '../services/admin-orders.service';
import {
  OrderQueryDto,
  OrderType,
  OrderStatus,
  PaymentStatus,
} from '../dto/order-query.dto';
import {
  UnifiedOrderListResponseDto,
  OrderStatisticsDto,
  UnifiedOrderDetailDto,
} from '../dto/unified-order-response.dto';

/**
 * Controller thống nhất cho quản lý tất cả đơn hàng (bus + food) bởi admin
 * Cung cấp API endpoints cho admin quản lý orders với pagination và filtering
 */
@ApiTags('Admin - Unified Orders Management')
@Controller({
  path: 'admin/orders',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminOrdersController {
  private readonly logger = new Logger(AdminOrdersController.name);

  constructor(private readonly adminOrdersService: AdminOrdersService) {}

  /**
   * Lấy tất cả đơn hàng (bus + food) với filtering và pagination
   * Endpoint chính được gọi từ frontend CMS
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get all orders (bus + food) with filtering and pagination',
    description:
      'Retrieve all orders from both bus and food court systems with advanced filtering, search, and pagination support for admin management.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10, max: 100)',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by order number, customer name, or phone',
    example: 'John',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: OrderType,
    description: 'Filter by order type (bus, food, or all)',
    example: OrderType.ALL,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: OrderStatus,
    description: 'Filter by order status',
    example: OrderStatus.CONFIRMED,
  })
  @ApiQuery({
    name: 'payment_status',
    required: false,
    enum: PaymentStatus,
    description: 'Filter by payment status',
    example: PaymentStatus.PAID,
  })
  @ApiQuery({
    name: 'date_from',
    required: false,
    type: String,
    description: 'Filter orders from this date (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @ApiQuery({
    name: 'date_to',
    required: false,
    type: String,
    description: 'Filter orders to this date (YYYY-MM-DD)',
    example: '2024-12-31',
  })
  @ApiQuery({
    name: 'sort_by',
    required: false,
    enum: ['created_at', 'order_number', 'total_amount', 'customer_name'],
    description: 'Sort by field',
    example: 'created_at',
  })
  @ApiQuery({
    name: 'sort_order',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order',
    example: 'DESC',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
    type: UnifiedOrderListResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters',
  })
  @ApiResponse({
    status: 403,
    description: 'Admin access required',
  })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getAllOrders(
    @Query() query: OrderQueryDto,
  ): Promise<UnifiedOrderListResponseDto> {
    this.logger.log('Admin fetching unified orders', {
      query: {
        ...query,
        // Log without sensitive data
        search: query.search ? '***' : undefined,
      },
    });

    try {
      const result = await this.adminOrdersService.getUnifiedOrders(query);

      this.logger.log('Successfully retrieved unified orders', {
        total: result.total,
        page: result.page,
        limit: result.limit,
        orders_returned: result.orders.length,
      });

      return result;
    } catch (error) {
      this.logger.error('Failed to retrieve unified orders', {
        error: error.message,
        stack: error.stack,
        query,
      });
      throw error;
    }
  }

  /**
   * Lấy chi tiết đơn hàng theo ID (bus hoặc food)
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get order details by ID',
    description:
      'Retrieve detailed information for a specific order (bus or food) by its ID. This endpoint automatically detects the order type and returns comprehensive details.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Order ID (UUID format)',
    example: '6b12aee3-dccf-4ba1-b839-ab0152333dac',
  })
  @ApiResponse({
    status: 200,
    description: 'Order details retrieved successfully',
    type: UnifiedOrderDetailDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Admin access required',
  })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getOrderById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UnifiedOrderDetailDto> {
    this.logger.log('Admin fetching order details', { orderId: id });

    try {
      const orderDetail = await this.adminOrdersService.getOrderDetailById(id);

      this.logger.log('Successfully retrieved order details', {
        orderId: id,
        orderType: orderDetail.type,
        orderNumber: orderDetail.order_number,
      });

      return orderDetail;
    } catch (error) {
      this.logger.error('Failed to retrieve order details', {
        error: error.message,
        stack: error.stack,
        orderId: id,
      });
      throw error;
    }
  }

  /**
   * Lấy thống kê tổng hợp của tất cả đơn hàng
   */
  @Get('statistics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get comprehensive order statistics',
    description:
      'Get detailed statistics for all orders including counts by status, payment status, type, revenue metrics, and time-based analytics.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order statistics retrieved successfully',
    type: OrderStatisticsDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Admin access required',
  })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getOrderStatistics(): Promise<OrderStatisticsDto> {
    this.logger.log('Admin fetching order statistics');

    try {
      const statistics = await this.adminOrdersService.getOrderStatistics();

      this.logger.log('Successfully retrieved order statistics', {
        total_orders: statistics.total,
        total_revenue: statistics.total_revenue,
        orders_today: statistics.orders_today,
      });

      return statistics;
    } catch (error) {
      this.logger.error('Failed to retrieve order statistics', {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  /**
   * Health check endpoint for admin orders service
   */
  @Get('test/admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Test admin orders access',
    description:
      'Test endpoint to verify admin authentication and unified orders service functionality',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin orders service access confirmed',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        timestamp: { type: 'string' },
        service: { type: 'string' },
        features: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
  })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  testAdminAccess(): {
    message: string;
    timestamp: string;
    service: string;
    features: string[];
  } {
    this.logger.log('Admin orders service test accessed');

    return {
      message: 'Admin unified orders service access confirmed',
      timestamp: new Date().toISOString(),
      service: 'unified-orders-management',
      features: [
        'unified_bus_food_orders',
        'advanced_filtering',
        'search_functionality',
        'pagination_support',
        'order_statistics',
        'type_based_filtering',
        'status_management',
        'payment_tracking',
        'date_range_filtering',
        'sorting_capabilities',
      ],
    };
  }
}
