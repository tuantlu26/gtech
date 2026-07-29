import {
  Controller,
  Get,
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
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { AdminRoles } from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import { BusOrderAdminService } from '../services/bus-order-admin.service';
import { BusOrderAdminFiltersDto } from '../dto/bus-order-admin-filters.dto';
import {
  BusOrderAdminResponseDto,
  BusOrderStatsDto,
} from '../dto/bus-order-admin-response.dto';
import { BusOrderResponseDto } from '../dto/bus-order-response.dto';

@ApiTags('Admin - Bus Orders')
@Controller({
  path: 'admin/bus-orders',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class BusOrderAdminController {
  private readonly logger = new Logger(BusOrderAdminController.name);

  constructor(private readonly busOrderAdminService: BusOrderAdminService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all bus orders with filters',
    description:
      'Retrieve all bus orders with advanced filtering options (Admin only)',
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
    description: 'Items per page (default: 20)',
    example: 20,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'failed'],
    description: 'Filter by order status',
  })
  @ApiQuery({
    name: 'payment_status',
    required: false,
    enum: ['pending', 'paid', 'failed'],
    description: 'Filter by payment status',
  })
  @ApiQuery({
    name: 'payment_method',
    required: false,
    enum: ['Cash', 'Credit Card', 'Bank Transfer'],
    description: 'Filter by payment method',
  })
  @ApiQuery({
    name: 'created_from',
    required: false,
    type: String,
    description: 'Filter orders created from this date (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @ApiQuery({
    name: 'created_to',
    required: false,
    type: String,
    description: 'Filter orders created until this date (YYYY-MM-DD)',
    example: '2024-12-31',
  })
  @ApiQuery({
    name: 'customer_name',
    required: false,
    type: String,
    description: 'Search by customer name',
    example: 'John Doe',
  })
  @ApiQuery({
    name: 'customer_phone',
    required: false,
    type: String,
    description: 'Search by customer phone',
    example: '+84901234567',
  })
  @ApiQuery({
    name: 'order_number',
    required: false,
    type: String,
    description: 'Search by order number',
    example: 'BO202412300001',
  })
  @ApiResponse({
    status: 200,
    description: 'Bus orders retrieved successfully',
    type: BusOrderAdminResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getAllOrders(@Query() filters: BusOrderAdminFiltersDto) {
    this.logger.log('Admin fetching bus orders with filters', { filters });
    return this.busOrderAdminService.getOrdersWithFilters(filters);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get bus order statistics',
    description: 'Get comprehensive bus order statistics for admin dashboard',
  })
  @ApiResponse({
    status: 200,
    description: 'Order statistics retrieved successfully',
    type: BusOrderStatsDto,
  })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getOrderStatistics(): Promise<BusOrderStatsDto> {
    this.logger.log('Admin fetching bus order statistics');
    return this.busOrderAdminService.getOrderStatistics();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get bus order by ID',
    description:
      'Retrieve a specific bus order by ID with all details (Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Bus order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Bus order retrieved successfully',
    type: BusOrderResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Bus order not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  async getOrderById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BusOrderResponseDto> {
    this.logger.log(`Admin fetching bus order with ID: ${id}`);
    return this.busOrderAdminService.getOrderByIdForAdmin(id);
  }

  @Get('test/admin')
  @ApiOperation({
    summary: 'Test admin access',
    description: 'Test endpoint for admin access verification',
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
  @AdminRoles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  testAdminAccess(): { message: string; timestamp: string } {
    return {
      message: 'Bus order admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
