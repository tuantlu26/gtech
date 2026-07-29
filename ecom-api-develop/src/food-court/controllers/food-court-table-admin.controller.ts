import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Logger,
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
import { AdminRoles } from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import {
  FoodCourtTableAdminService,
  TableWithLinkQr,
} from '../services/food-court-table-admin.service';
import { CreateFoodCourtTableDto } from '../dto/create-food-court-table.dto';
import { UpdateFoodCourtTableDto } from '../dto/update-food-court-table.dto';

@ApiTags('Food Court Table Management (Super Admin Only)')
@Controller({
  path: 'admin/food-court/tables',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class FoodCourtTableAdminController {
  private readonly logger = new Logger(FoodCourtTableAdminController.name);

  constructor(private readonly tableAdminService: FoodCourtTableAdminService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all food court tables',
    description:
      'Retrieve all food court tables with pagination and filtering (Super Admin only)',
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
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by table number or QR code',
  })
  @ApiResponse({
    status: 200,
    description: 'Tables retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        tables: {
          type: 'array',
          items: {
            allOf: [
              { $ref: '#/components/schemas/FoodCourtTable' },
              {
                type: 'object',
                properties: {
                  link_qr: {
                    type: 'string',
                    example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
                    description:
                      'Generated QR link combining APP_BASE_URL + merchants + qrCode',
                  },
                },
              },
            ],
          },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        pages: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAllTables(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('isActive') isActive?: boolean,
    @Query('search') search?: string,
  ) {
    this.logger.log(
      `Fetching tables - page: ${page}, limit: ${limit}, isActive: ${isActive}, search: ${search}`,
    );
    return this.tableAdminService.getAllTables(page, limit, isActive, search);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get table by ID',
    description:
      'Retrieve a specific food court table by ID (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Table ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Table retrieved successfully',
    schema: {
      allOf: [
        { $ref: '#/components/schemas/FoodCourtTable' },
        {
          type: 'object',
          properties: {
            link_qr: {
              type: 'string',
              example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
              description:
                'Generated QR link combining APP_BASE_URL + merchants + qrCode',
            },
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Table not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getTableById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TableWithLinkQr> {
    this.logger.log(`Fetching table with ID: ${id}`);
    return this.tableAdminService.getTableById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create food court table',
    description: 'Create a new food court table (Super Admin only)',
  })
  @ApiBody({ type: CreateFoodCourtTableDto })
  @ApiResponse({
    status: 201,
    description: 'Table created successfully',
    schema: {
      allOf: [
        { $ref: '#/components/schemas/FoodCourtTable' },
        {
          type: 'object',
          properties: {
            link_qr: {
              type: 'string',
              example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
              description:
                'Generated QR link combining APP_BASE_URL + merchants + qrCode',
            },
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid table data or table number/QR code already exists',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async createTable(
    @Body() createTableDto: CreateFoodCourtTableDto,
  ): Promise<TableWithLinkQr> {
    this.logger.log(
      `Creating table with number: ${createTableDto.table_number}`,
    );
    return this.tableAdminService.createTable(createTableDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update food court table',
    description: 'Update food court table information (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Table ID',
  })
  @ApiBody({ type: UpdateFoodCourtTableDto })
  @ApiResponse({
    status: 200,
    description: 'Table updated successfully',
    schema: {
      allOf: [
        { $ref: '#/components/schemas/FoodCourtTable' },
        {
          type: 'object',
          properties: {
            link_qr: {
              type: 'string',
              example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
              description:
                'Generated QR link combining APP_BASE_URL + merchants + qrCode',
            },
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid table data or table number/QR code already exists',
  })
  @ApiResponse({ status: 404, description: 'Table not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateTable(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTableDto: UpdateFoodCourtTableDto,
  ): Promise<TableWithLinkQr> {
    this.logger.log(`Updating table with ID: ${id}`);
    return this.tableAdminService.updateTable(id, updateTableDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete food court table',
    description: 'Delete a food court table (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Table ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Table deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Table not found' })
  @ApiResponse({
    status: 400,
    description: 'Table cannot be deleted due to existing orders',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteTable(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting table with ID: ${id}`);
    await this.tableAdminService.deleteTable(id);
    return { message: 'Table deleted successfully' };
  }

  @Post(':id/activate')
  @ApiOperation({
    summary: 'Activate table',
    description: 'Activate a food court table (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Table ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Table activated successfully',
    schema: {
      allOf: [
        { $ref: '#/components/schemas/FoodCourtTable' },
        {
          type: 'object',
          properties: {
            link_qr: {
              type: 'string',
              example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
              description:
                'Generated QR link combining APP_BASE_URL + merchants + qrCode',
            },
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Table not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async activateTable(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TableWithLinkQr> {
    this.logger.log(`Activating table with ID: ${id}`);
    return this.tableAdminService.toggleTableStatus(id, true);
  }

  @Post(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate table',
    description: 'Deactivate a food court table (Super Admin only)',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'Table ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Table deactivated successfully',
    schema: {
      allOf: [
        { $ref: '#/components/schemas/FoodCourtTable' },
        {
          type: 'object',
          properties: {
            link_qr: {
              type: 'string',
              example: 'https://example.com/merchants?qr=QR-T001-XYZ123',
              description:
                'Generated QR link combining APP_BASE_URL + merchants + qrCode',
            },
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Table not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deactivateTable(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TableWithLinkQr> {
    this.logger.log(`Deactivating table with ID: ${id}`);
    return this.tableAdminService.toggleTableStatus(id, false);
  }

  @Get('statistics/overview')
  @ApiOperation({
    summary: 'Get table statistics',
    description: 'Get food court table statistics overview (Super Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Table statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        active: { type: 'number' },
        inactive: { type: 'number' },
        recentlyCreated: { type: 'number' },
        activePercentage: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getTableStatistics() {
    this.logger.log('Fetching table statistics');
    return this.tableAdminService.getTableStatistics();
  }

  @Get('test/admin')
  @ApiOperation({
    summary: 'Test admin access',
    description:
      'Test endpoint for food court table management admin access verification',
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
      message: 'Food court table management admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
