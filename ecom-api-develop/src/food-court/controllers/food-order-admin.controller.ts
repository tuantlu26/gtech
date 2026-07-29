import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Logger,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import {
  AdminRoles,
  Public,
} from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import { FoodOrder } from '../entities/food-order.entity';
import { FoodOrderAdminService } from '../services/food-order-admin.service';
import { FoodOrderFiltersDto } from '../dto/food-order-filters.dto';
import {
  UpdateFoodOrderStatusDto,
  UpdateFoodOrderPaymentStatusDto,
} from '../dto/update-food-order-status.dto';

@ApiTags('Food Order Management (Super Admin Only)')
@Controller({
  path: 'admin/food-orders',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class FoodOrderAdminController {
  private readonly logger = new Logger(FoodOrderAdminController.name);

  constructor(private readonly foodOrderAdminService: FoodOrderAdminService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all food orders',
    description:
      'Retrieve all food orders with advanced filtering and pagination (Admin only)',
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
    name: 'search',
    required: false,
    type: String,
    description:
      'Search by order number, table number, or special instructions',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: [
      'pending',
      'confirmed',
      'preparing',
      'ready',
      'completed',
      'cancelled',
    ],
    description: 'Filter by order status',
  })
  @ApiQuery({
    name: 'payment_status',
    required: false,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    description: 'Filter by payment status',
  })
  @ApiQuery({
    name: 'payment_method',
    required: false,
    enum: ['card', 'e_wallet', 'cash'],
    description: 'Filter by payment method',
  })
  @ApiQuery({
    name: 'delivery_type',
    required: false,
    enum: ['self_pickup', 'table_delivery'],
    description: 'Filter by delivery type',
  })
  @ApiQuery({
    name: 'table_id',
    required: false,
    type: String,
    description: 'Filter by table ID',
  })
  @ApiQuery({
    name: 'date_from',
    required: false,
    type: String,
    description: 'Filter orders from this date (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'date_to',
    required: false,
    type: String,
    description: 'Filter orders to this date (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'min_amount',
    required: false,
    type: Number,
    description: 'Minimum total amount',
  })
  @ApiQuery({
    name: 'max_amount',
    required: false,
    type: Number,
    description: 'Maximum total amount',
  })
  @ApiQuery({
    name: 'sort_by',
    required: false,
    enum: ['created_at', 'ordered_at', 'total_amount', 'order_number'],
    description: 'Sort by field',
  })
  @ApiQuery({
    name: 'sort_order',
    required: false,
    enum: ['ASC', 'DESC'],
    description: 'Sort order',
  })
  @ApiResponse({
    status: 200,
    description: 'Food orders retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        orders: {
          type: 'array',
          items: { $ref: '#/components/schemas/FoodOrder' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        pages: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAllOrders(@Query() filters: FoodOrderFiltersDto) {
    this.logger.log(
      `Fetching food orders with filters: ${JSON.stringify(filters)}`,
    );
    return this.foodOrderAdminService.getAllOrders(filters);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get food order statistics',
    description:
      'Get comprehensive food order statistics and analytics (Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Food order statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        by_status: {
          type: 'object',
          properties: {
            pending: { type: 'number' },
            confirmed: { type: 'number' },
            preparing: { type: 'number' },
            ready: { type: 'number' },
            completed: { type: 'number' },
            cancelled: { type: 'number' },
          },
        },
        by_payment_status: {
          type: 'object',
          properties: {
            pending: { type: 'number' },
            paid: { type: 'number' },
            failed: { type: 'number' },
            refunded: { type: 'number' },
          },
        },
        total_revenue: { type: 'number' },
        avg_order_value: { type: 'number' },
        orders_today: { type: 'number' },
        orders_this_week: { type: 'number' },
        orders_this_month: { type: 'number' },
        top_tables: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              table_id: { type: 'string' },
              table_number: { type: 'string' },
              order_count: { type: 'number' },
              total_revenue: { type: 'number' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getOrderStatistics() {
    this.logger.log('Fetching food order statistics');
    return this.foodOrderAdminService.getOrderStatistics();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get food order by ID',
    description: 'Retrieve a specific food order with all details (Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Food order ID (UUID)',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @ApiResponse({
    status: 200,
    description: 'Food order retrieved successfully',
    type: FoodOrder,
  })
  @ApiResponse({ status: 404, description: 'Food order not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getOrderById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FoodOrder> {
    this.logger.log(`Fetching food order with ID: ${id}`);
    return this.foodOrderAdminService.getOrderById(id);
  }

  @Put(':id/status')
  @ApiOperation({
    summary: 'Update food order status',
    description: 'Update the status of a food order (Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Food order ID (UUID)',
  })
  @ApiBody({ type: UpdateFoodOrderStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Food order status updated successfully',
    type: FoodOrder,
  })
  @ApiResponse({ status: 404, description: 'Food order not found' })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateOrderStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateFoodOrderStatusDto,
  ): Promise<FoodOrder> {
    this.logger.log(
      `Updating status for food order ${id} to ${updateStatusDto.status}`,
    );
    return this.foodOrderAdminService.updateOrderStatus(id, updateStatusDto);
  }

  @Put(':id/payment-status')
  @Public()
  @ApiOperation({
    summary: 'Update food order payment status',
    description: 'Update the payment status of a food order (Public endpoint)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Food order ID (UUID)',
  })
  @ApiBody({ type: UpdateFoodOrderPaymentStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Food order payment status updated successfully',
    type: FoodOrder,
  })
  @ApiResponse({ status: 404, description: 'Food order not found' })
  @ApiResponse({ status: 400, description: 'Invalid payment status change' })
  async updatePaymentStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePaymentStatusDto: UpdateFoodOrderPaymentStatusDto,
  ): Promise<FoodOrder> {
    this.logger.log(
      `Updating payment status for food order ${id} to ${updatePaymentStatusDto.payment_status}`,
    );
    return this.foodOrderAdminService.updatePaymentStatus(
      id,
      updatePaymentStatusDto,
    );
  }

  @Put(':id/cancel')
  @ApiOperation({
    summary: 'Cancel food order',
    description: 'Cancel a food order with optional reason (Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Food order ID (UUID)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: {
          type: 'string',
          description: 'Optional reason for cancellation',
          example: 'Customer requested cancellation',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Food order cancelled successfully',
    type: FoodOrder,
  })
  @ApiResponse({ status: 404, description: 'Food order not found' })
  @ApiResponse({
    status: 400,
    description: 'Food order is already cancelled or completed',
  })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async cancelOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
  ): Promise<FoodOrder> {
    this.logger.log(`Cancelling food order with ID: ${id}`);
    return this.foodOrderAdminService.cancelOrder(id, body.reason);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete food order',
    description:
      'Delete a food order (Super Admin only - restricted conditions apply)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    description: 'Food order ID (UUID)',
  })
  @ApiResponse({
    status: 200,
    description: 'Food order deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Food order not found' })
  @ApiResponse({
    status: 400,
    description: 'Can only delete cancelled orders or recent pending orders',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteOrder(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting food order with ID: ${id}`);
    await this.foodOrderAdminService.deleteOrder(id);
    return { message: 'Food order deleted successfully' };
  }

  @Get('test/admin')
  @ApiOperation({
    summary: 'Test admin access',
    description:
      'Test endpoint for food order management admin access verification',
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
      message: 'Food order management admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
