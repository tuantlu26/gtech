import {
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Get,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DatabaseSeederService } from '../database/database-seeder.service';
import { OrderService } from '../order/order.service';
import { Auth } from '../auth/decorators/auth.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { Order } from '../order/entities/order.entity';

@ApiTags('Admin')
// @ApiBearerAuth()
// @Auth()
@Controller({
  path: 'admin',
  version: '1',
})
export class AdminController {
  private readonly logger = new Logger(AdminController.name);

  constructor(
    private readonly databaseSeederService: DatabaseSeederService,
    private readonly orderService: OrderService,
  ) {}

  /**
   * Seed the database with initial data including users
   */
  @Post('seed')
  @HttpCode(HttpStatus.OK)
  @Roles(EmployeeRole.ADMIN)
  @ApiOperation({
    summary: 'Seed database with initial data',
    description: `Seeds the database with initial data including users:
    - Admin User: admin@example.com / Admin123!
    - Manager One: manager1@example.com / Manager123!
    - Operator One: operator1@example.com / Operator123!
    - And additional sample users for testing`,
  })
  @ApiResponse({
    status: 200,
    description: 'Database seeded successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Database seeded successfully',
        },
        timestamp: {
          type: 'string',
          example: '2024-01-01T12:00:00.000Z',
        },
        status: {
          type: 'string',
          example: 'success',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Database seeding failed',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Database seeding failed',
        },
        error: {
          type: 'string',
          example: 'Error details',
        },
        timestamp: {
          type: 'string',
          example: '2024-01-01T12:00:00.000Z',
        },
        status: {
          type: 'string',
          example: 'error',
        },
      },
    },
  })
  async seedDatabase(): Promise<{
    message: string;
    timestamp: string;
    status: string;
  }> {
    this.logger.log('Received request to seed database');

    try {
      await this.databaseSeederService.seedDatabase();
      this.logger.log('Database seeding completed successfully');

      return {
        message: 'Database seeded successfully',
        timestamp: new Date().toISOString(),
        status: 'success',
      };
    } catch (error) {
      this.logger.error('Database seeding failed:', error);
      throw error;
    }
  }

  /**
   * Get all orders with complete bus data for admin review
   */
  @Get('orders')
  @HttpCode(HttpStatus.OK)
  @Roles(EmployeeRole.ADMIN)
  @Auth()
  @ApiOperation({
    summary: 'Get all orders with complete bus information',
    description:
      'Retrieves all orders with comprehensive bus data including schedules, routes, fleet information, and customer details for administrative review.',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully with complete bus data',
    schema: {
      type: 'object',
      properties: {
        orders: {
          type: 'array',
          items: { $ref: '#/components/schemas/Order' },
        },
        total: {
          type: 'number',
          example: 25,
        },
        timestamp: {
          type: 'string',
          example: '2024-03-20T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
  })
  async getOrdersWithBusData(): Promise<{
    orders: Order[];
    total: number;
    timestamp: string;
  }> {
    this.logger.log('Admin orders endpoint called');

    try {
      const orders = await this.orderService.findAll();

      return {
        orders: orders,
        total: orders.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Failed to retrieve admin orders:', error);
      throw error;
    }
  }

  /**
   * Admin test endpoint for smoke testing
   */
  @Get('test')
  @ApiOperation({ summary: 'Admin module health check' })
  @ApiResponse({
    status: 200,
    description: 'Admin module is working correctly',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Admin module is working correctly',
        },
        timestamp: {
          type: 'string',
          example: '2024-01-01T12:00:00.000Z',
        },
        availableEndpoints: {
          type: 'array',
          items: { type: 'string' },
          example: [
            'POST /v1/admin/seed',
            'GET /v1/admin/test',
            'GET /v1/admin/orders',
          ],
        },
      },
    },
  })
  adminTest(): {
    message: string;
    timestamp: string;
    availableEndpoints: string[];
  } {
    this.logger.log('Admin test endpoint called');
    return {
      message: 'Admin module is working correctly',
      timestamp: new Date().toISOString(),
      availableEndpoints: [
        'POST /v1/admin/seed',
        'GET /v1/admin/test',
        'GET /v1/admin/orders',
      ],
    };
  }
}
