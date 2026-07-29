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
  ParseIntPipe,
  NotFoundException,
  Logger,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { AdminRoles } from '../decorators/admin-roles.decorator';
import { AdminRole, Admin } from '../entities/admin.entity';
import { UpdateAdminDto } from '../dto/update-admin.dto';
import { CreateAdminDto } from '../dto/create-admin.dto';
import { AdminManagementService } from '../services/admin-management.service';

@ApiTags('Admin Management (Super Admin Only)')
@Controller({
  path: 'admin/admins',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminManagementController {
  private readonly logger = new Logger(AdminManagementController.name);

  constructor(
    private readonly adminManagementService: AdminManagementService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all admins',
    description: 'Retrieve all admins with pagination (Super Admin only)',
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
    name: 'role',
    required: false,
    enum: AdminRole,
    description: 'Filter by admin role',
  })
  @ApiResponse({
    status: 200,
    description: 'Admins retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        admins: {
          type: 'array',
          items: { $ref: '#/components/schemas/Admin' },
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
  async getAllAdmins(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('role') role?: AdminRole,
  ) {
    this.logger.log(`Fetching admins - page: ${page}, limit: ${limit}`);
    return this.adminManagementService.getAllAdmins(page, limit, role);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get admin by ID',
    description: 'Retrieve a specific admin by their ID (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'Admin ID' })
  @ApiResponse({
    status: 200,
    description: 'Admin retrieved successfully',
    type: Admin,
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAdminById(@Param('id', ParseIntPipe) id: number): Promise<Admin> {
    this.logger.log(`Fetching admin with ID: ${id}`);
    const admin = await this.adminManagementService.getAdminById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }
    return admin;
  }

  @Post()
  @ApiOperation({
    summary: 'Create admin',
    description: 'Create a new admin account (Super Admin only)',
  })
  @ApiResponse({
    status: 201,
    description: 'Admin created successfully',
    type: Admin,
  })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async createAdmin(@Body() createAdminDto: CreateAdminDto): Promise<Admin> {
    this.logger.log(`Creating admin with email: ${createAdminDto.email}`);
    return this.adminManagementService.createAdmin(createAdminDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update admin',
    description: 'Update admin information (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'Admin ID' })
  @ApiResponse({
    status: 200,
    description: 'Admin updated successfully',
    type: Admin,
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAdminDto: UpdateAdminDto,
    @Request() req: any,
  ): Promise<Admin> {
    this.logger.log(`Updating admin with ID: ${id}`);
    return this.adminManagementService.updateAdmin(
      id,
      updateAdminDto,
      req.user,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete admin',
    description: 'Delete an admin account (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'Admin ID' })
  @ApiResponse({
    status: 200,
    description: 'Admin deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting admin with ID: ${id}`);
    await this.adminManagementService.deleteAdmin(id, req.user);
    return { message: 'Admin deleted successfully' };
  }

  @Post(':id/activate')
  @ApiOperation({
    summary: 'Activate admin',
    description: 'Activate an admin account (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'Admin ID' })
  @ApiResponse({
    status: 200,
    description: 'Admin activated successfully',
    type: Admin,
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async activateAdmin(@Param('id', ParseIntPipe) id: number): Promise<Admin> {
    this.logger.log(`Activating admin with ID: ${id}`);
    return this.adminManagementService.toggleAdminStatus(id, true);
  }

  @Post(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate admin',
    description: 'Deactivate an admin account (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'Admin ID' })
  @ApiResponse({
    status: 200,
    description: 'Admin deactivated successfully',
    type: Admin,
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deactivateAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ): Promise<Admin> {
    this.logger.log(`Deactivating admin with ID: ${id}`);
    return this.adminManagementService.toggleAdminStatus(id, false, req.user);
  }

  @Get('statistics/overview')
  @ApiOperation({
    summary: 'Get admin statistics',
    description: 'Get admin statistics overview (Super Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Admin statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        active: { type: 'number' },
        by_role: {
          type: 'object',
          properties: {
            super_admin: { type: 'number' },
            admin: { type: 'number' },
            moderator: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAdminStatistics() {
    return this.adminManagementService.getAdminStats();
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
  @AdminRoles(AdminRole.SUPER_ADMIN)
  testAdminAccess(): { message: string; timestamp: string } {
    return {
      message: 'Admin management access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
