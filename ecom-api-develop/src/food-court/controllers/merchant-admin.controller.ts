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
  Patch,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { AdminRoles } from '../../auth/decorators/admin-roles.decorator';
import { AdminRole } from '../../auth/entities/admin.entity';
import { MerchantAdminService } from '../services/merchant-admin.service';
import { CreateMerchantDto } from '../dto/create-merchant.dto';
import { UpdateMerchantDto } from '../dto/update-merchant.dto';
import { MerchantAdminFiltersDto } from '../dto/merchant-admin-filters.dto';
import {
  MerchantAdminListResponseDto,
  MerchantStatisticsDto,
} from '../dto/merchant-admin-response.dto';
import { Merchant } from '../entities/merchant.entity';
import { UploadMerchantCoverImageDto } from '../dto/upload-merchant-cover-image.dto';
import { UploadMerchantLogoImageDto } from '../dto/upload-merchant-logo-image.dto';
import { UploadedImage } from '../../shared/services/file.service';

@ApiTags('Merchant Management (Super Admin Only)')
@Controller({
  path: 'admin/merchants',
  version: '1',
})
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class MerchantAdminController {
  private readonly logger = new Logger(MerchantAdminController.name);

  constructor(private readonly merchantAdminService: MerchantAdminService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all merchants',
    description:
      'Retrieve all merchants with filtering and pagination (Super Admin only)',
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
    name: 'name',
    required: false,
    type: String,
    description: 'Filter by merchant name (partial match)',
  })
  @ApiQuery({
    name: 'contact_email',
    required: false,
    type: String,
    description: 'Filter by contact email (partial match)',
  })
  @ApiQuery({
    name: 'is_active',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiQuery({
    name: 'sort_by',
    required: false,
    type: String,
    description: 'Sort field (default: display_order)',
  })
  @ApiQuery({
    name: 'sort_order',
    required: false,
    type: String,
    description: 'Sort order (default: asc)',
  })
  @ApiResponse({
    status: 200,
    description: 'Merchants retrieved successfully',
    type: MerchantAdminListResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getAllMerchants(
    @Query() filters: MerchantAdminFiltersDto,
  ): Promise<MerchantAdminListResponseDto> {
    this.logger.log(
      `Fetching merchants with filters: ${JSON.stringify(filters)}`,
    );
    return this.merchantAdminService.getAllMerchants(filters);
  }

  @Get('statistics')
  @ApiOperation({
    summary: 'Get merchant statistics',
    description: 'Get merchant statistics overview (Super Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Merchant statistics retrieved successfully',
    type: MerchantStatisticsDto,
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getMerchantStatistics(): Promise<MerchantStatisticsDto> {
    this.logger.log('Fetching merchant statistics');
    return this.merchantAdminService.getMerchantStatistics();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get merchant by ID',
    description: 'Retrieve a specific merchant by ID (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 200,
    description: 'Merchant retrieved successfully',
    type: Merchant,
  })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async getMerchantById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Merchant> {
    this.logger.log(`Fetching merchant with ID: ${id}`);
    return this.merchantAdminService.getMerchantById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create merchant',
    description: 'Create a new merchant in the food court (Super Admin only)',
  })
  @ApiBody({ type: CreateMerchantDto })
  @ApiResponse({
    status: 201,
    description: 'Merchant created successfully',
    type: Merchant,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid merchant data',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async createMerchant(
    @Body() createMerchantDto: CreateMerchantDto,
  ): Promise<Merchant> {
    this.logger.log(`Creating merchant: ${createMerchantDto.name}`);
    return this.merchantAdminService.createMerchant(createMerchantDto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update merchant',
    description: 'Update merchant information (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiBody({ type: UpdateMerchantDto })
  @ApiResponse({
    status: 200,
    description: 'Merchant updated successfully',
    type: Merchant,
  })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({ status: 409, description: 'Merchant name already exists' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async updateMerchant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMerchantDto: UpdateMerchantDto,
  ): Promise<Merchant> {
    this.logger.log(`Updating merchant with ID: ${id}`);
    return this.merchantAdminService.updateMerchant(id, updateMerchantDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete merchant',
    description:
      'Soft delete a merchant by setting is_active to false (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 204,
    description: 'Merchant deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete merchant due to active items or orders',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteMerchant(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    this.logger.log(`Deleting merchant with ID: ${id}`);
    return this.merchantAdminService.deleteMerchant(id);
  }

  @Patch(':id/activate')
  @ApiOperation({
    summary: 'Activate merchant',
    description: 'Activate a merchant (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 200,
    description: 'Merchant activated successfully',
    type: Merchant,
  })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async activateMerchant(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Merchant> {
    this.logger.log(`Activating merchant with ID: ${id}`);
    return this.merchantAdminService.toggleMerchantStatus(id, true);
  }

  @Patch(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate merchant',
    description: 'Deactivate a merchant (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 200,
    description: 'Merchant deactivated successfully',
    type: Merchant,
  })
  @ApiResponse({ status: 404, description: 'Merchant not found' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deactivateMerchant(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Merchant> {
    this.logger.log(`Deactivating merchant with ID: ${id}`);
    return this.merchantAdminService.toggleMerchantStatus(id, false);
  }

  @Get('test/admin')
  @ApiOperation({
    summary: 'Test admin access',
    description:
      'Test endpoint for merchant management admin access verification',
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
      message: 'Merchant management admin access confirmed',
      timestamp: new Date().toISOString(),
    };
  }

  // Image Management Endpoints

  @Post(':id/cover-image')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload merchant cover image',
    description:
      'Upload or replace cover image for a merchant (Super Admin only)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiQuery({
    name: 'generateWebP',
    type: 'boolean',
    required: false,
    description: 'Whether to generate WebP versions of the images',
    example: true,
  })
  @ApiBody({ type: UploadMerchantCoverImageDto })
  @ApiResponse({
    status: 201,
    description: 'Cover image uploaded successfully with multiple sizes.',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid file or upload failed.' })
  @ApiResponse({ status: 404, description: 'Merchant not found.' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async uploadCoverImage(
    @Param('id', ParseUUIDPipe) merchantId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    this.logger.log(`Uploading cover image for merchant: ${merchantId}`);
    return this.merchantAdminService.uploadCoverImage(merchantId, file, {
      generateWebP,
    });
  }

  @Delete(':id/cover-image')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete merchant cover image',
    description: 'Delete cover image from a merchant (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 204,
    description: 'Cover image deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Merchant or cover image not found.',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteCoverImage(
    @Param('id', ParseUUIDPipe) merchantId: string,
  ): Promise<void> {
    this.logger.log(`Deleting cover image for merchant: ${merchantId}`);
    return this.merchantAdminService.deleteCoverImage(merchantId);
  }

  @Post(':id/logo-image')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload merchant logo image',
    description:
      'Upload or replace logo image for a merchant (Super Admin only)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiQuery({
    name: 'generateWebP',
    type: 'boolean',
    required: false,
    description: 'Whether to generate WebP versions of the images',
    example: true,
  })
  @ApiBody({ type: UploadMerchantLogoImageDto })
  @ApiResponse({
    status: 201,
    description: 'Logo image uploaded successfully with multiple sizes.',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid file or upload failed.' })
  @ApiResponse({ status: 404, description: 'Merchant not found.' })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async uploadLogoImage(
    @Param('id', ParseUUIDPipe) merchantId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    this.logger.log(`Uploading logo image for merchant: ${merchantId}`);
    return this.merchantAdminService.uploadLogoImage(merchantId, file, {
      generateWebP,
    });
  }

  @Delete(':id/logo-image')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete merchant logo image',
    description: 'Delete logo image from a merchant (Super Admin only)',
  })
  @ApiParam({ name: 'id', type: 'string', description: 'Merchant ID' })
  @ApiResponse({
    status: 204,
    description: 'Logo image deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Merchant or logo image not found.',
  })
  @ApiResponse({ status: 403, description: 'Super Admin access required' })
  @AdminRoles(AdminRole.SUPER_ADMIN)
  async deleteLogoImage(
    @Param('id', ParseUUIDPipe) merchantId: string,
  ): Promise<void> {
    this.logger.log(`Deleting logo image for merchant: ${merchantId}`);
    return this.merchantAdminService.deleteLogoImage(merchantId);
  }
}
