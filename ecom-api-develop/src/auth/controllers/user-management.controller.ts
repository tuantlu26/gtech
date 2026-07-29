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
import { AdminRole } from '../entities/admin.entity';
import { User } from '../entities/user.entity';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UpdateUserMetadataDto } from '../dto/update-user-metadata.dto';
import { UserManagementService } from '../services/user-management.service';

@ApiTags('User Management (Super Admin Only)')
@Controller({
  path: 'admin/users',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class UserManagementController {
  private readonly logger = new Logger(UserManagementController.name);

  constructor(private readonly userManagementService: UserManagementService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all users',
    description: 'Retrieve all users with pagination (Admin only)',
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
    name: 'search',
    required: false,
    type: String,
    description: 'Search by phone number, name or email',
  })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        users: {
          type: 'array',
          items: { $ref: '#/components/schemas/User' },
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
  async getAllUsers(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('search') search?: string,
  ) {
    this.logger.log(`Fetching users - page: ${page}, limit: ${limit}`);
    return this.userManagementService.getAllUsers(page, limit, search);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieve a specific user by their ID (Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getUserById(@Param('id', ParseIntPipe) id: number): Promise<User> {
    this.logger.log(`Fetching user with ID: ${id}`);
    const user = await this.userManagementService.getUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update user',
    description: 'Update user information (Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    this.logger.log(`Updating user with ID: ${id}`);
    return this.userManagementService.updateUser(id, updateUserDto);
  }

  @Put(':id/metadata')
  @ApiOperation({
    summary: 'Update user metadata',
    description: 'Update user metadata with any unstructured data (Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User metadata updated successfully',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateUserMetadata(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserMetadataDto: UpdateUserMetadataDto,
  ): Promise<User> {
    this.logger.log(`Updating metadata for user with ID: ${id}`);
    return this.userManagementService.updateUserMetadata(
      id,
      updateUserMetadataDto,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete user',
    description: 'Delete a user account (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteUser(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    this.logger.log(`Deleting user with ID: ${id}`);
    await this.userManagementService.deleteUser(id);
    return { message: 'User deleted successfully' };
  }

  @Post(':id/activate')
  @ApiOperation({
    summary: 'Activate user',
    description: 'Activate a user account (Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User activated successfully',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async activateUser(@Param('id', ParseIntPipe) id: number): Promise<User> {
    this.logger.log(`Activating user with ID: ${id}`);
    return this.userManagementService.toggleUserStatus(id, true);
  }

  @Post(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate user',
    description: 'Deactivate a user account (Admin only)',
  })
  @ApiParam({ name: 'id', type: 'number', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User deactivated successfully',
    type: User,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deactivateUser(@Param('id', ParseIntPipe) id: number): Promise<User> {
    this.logger.log(`Deactivating user with ID: ${id}`);
    return this.userManagementService.toggleUserStatus(id, false);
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
      message: 'User management admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }
}
