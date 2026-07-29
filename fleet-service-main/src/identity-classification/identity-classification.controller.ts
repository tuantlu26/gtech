import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { IdentityClassificationService } from './identity-classification.service';
import { CreateIdentityClassificationDto } from './dto/create-identity-classification.dto';
import { UpdateIdentityClassificationDto } from './dto/update-identity-classification.dto';
import { IdentityClassificationQueryDto } from './dto/identity-classification-query.dto';
import {
  IdentityClassificationResponseDto,
  PaginatedIdentityClassificationResponseDto,
} from './dto/identity-classification-response.dto';

@ApiTags('Identity Classifications')
@ApiBearerAuth()
@Auth()
@Controller({
  path: 'identity-classifications',
  version: '1',
})
export class IdentityClassificationController {
  constructor(
    private readonly identityClassificationService: IdentityClassificationService,
  ) {}

  /**
   * Creates a new identity classification
   */
  @Post()
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({
    summary: 'Create a new identity classification',
    description:
      'Creates a new identity classification with specified method type. Each classification supports only one identity method (card, qr_code, fingerprint, or face_recognition).',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Identity classification created successfully',
    type: IdentityClassificationResponseDto,
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      classification_name: 'Senior Driver - Card Access',
      classification_code: 'DRV001',
      identity_group_id: '123e4567-e89b-12d3-a456-426614174001',
      identity_group: {
        id: '123e4567-e89b-12d3-a456-426614174001',
        group_name: 'Drivers',
      },
      type: 'employee',
      status: 'active',
      identity_method: 'card',
      description: 'Senior level bus driver with card access',
      is_active: true,
      created_at: '2024-01-01T12:00:00.000Z',
      updated_at: '2024-01-01T12:00:00.000Z',
    },
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Classification code already exists',
    example: {
      statusCode: 409,
      message: "Classification code 'DRV001' already exists",
      error: 'Conflict',
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
    example: {
      statusCode: 400,
      message: [
        'classification_name must be longer than or equal to 1 characters',
      ],
      error: 'Bad Request',
    },
  })
  async createIdentityClassification(
    @Body() createDto: CreateIdentityClassificationDto,
  ): Promise<IdentityClassificationResponseDto> {
    return this.identityClassificationService.createIdentityClassification(
      createDto,
    );
  }

  /**
   * Retrieves all identity classifications with optional filtering and pagination
   */
  @Get()
  @ApiOperation({
    summary: 'Get all identity classifications with optional filtering',
  })
  @ApiQuery({
    name: 'classification_name',
    required: false,
    description: 'Filter by classification name (partial match)',
  })
  @ApiQuery({
    name: 'classification_code',
    required: false,
    description: 'Filter by classification code (partial match)',
  })
  @ApiQuery({
    name: 'identity_group',
    required: false,
    description: 'Filter by identity group',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Filter by type',
    enum: ['employee', 'visitor', 'contractor', 'maintenance'],
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filter by status',
    enum: ['active', 'inactive', 'not_used', 'suspended'],
  })
  @ApiQuery({
    name: 'is_active',
    required: false,
    description: 'Filter by active status',
    type: Boolean,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page',
    type: Number,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term for name or code',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity classifications retrieved successfully',
    type: PaginatedIdentityClassificationResponseDto,
  })
  async findAllIdentityClassifications(
    @Query() queryDto: IdentityClassificationQueryDto,
  ): Promise<PaginatedIdentityClassificationResponseDto> {
    return this.identityClassificationService.findAllIdentityClassifications(
      queryDto,
    );
  }

  /**
   * Retrieves a specific identity classification by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get identity classification by ID' })
  @ApiParam({
    name: 'id',
    description: 'Identity classification UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity classification retrieved successfully',
    type: IdentityClassificationResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity classification not found',
  })
  async findIdentityClassificationById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<IdentityClassificationResponseDto> {
    return this.identityClassificationService.findIdentityClassificationById(
      id,
    );
  }

  /**
   * Updates an existing identity classification
   */
  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Update identity classification' })
  @ApiParam({
    name: 'id',
    description: 'Identity classification UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity classification updated successfully',
    type: IdentityClassificationResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity classification not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Classification code already exists',
  })
  async updateIdentityClassification(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateIdentityClassificationDto,
  ): Promise<IdentityClassificationResponseDto> {
    return this.identityClassificationService.updateIdentityClassification(
      id,
      updateDto,
    );
  }

  /**
   * Soft deletes an identity classification
   */
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete identity classification (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'Identity classification UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Identity classification deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity classification not found',
  })
  async deleteIdentityClassification(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.identityClassificationService.deleteIdentityClassification(id);
  }

  /**
   * Permanently deletes an identity classification
   */
  @Delete(':id/permanent')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Permanently delete identity classification (hard delete)',
  })
  @ApiParam({
    name: 'id',
    description: 'Identity classification UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Identity classification permanently deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity classification not found',
  })
  async permanentDeleteIdentityClassification(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.identityClassificationService.permanentDeleteIdentityClassification(
      id,
    );
  }

  /**
   * Retrieves distinct identity groups
   */
  @Get('groups/list')
  @ApiOperation({ summary: 'Get list of distinct identity groups' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity groups retrieved successfully',
    type: [String],
  })
  async getIdentityGroups(): Promise<string[]> {
    return this.identityClassificationService.getIdentityGroups();
  }

  /**
   * Admin test endpoint for smoke testing
   */
  @Get('admin/test')
  @ApiOperation({ summary: 'Test endpoint for smoke testing' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns test message to verify the controller is working',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Identity Classifications module is working',
        },
        timestamp: { type: 'string', example: '2024-01-01T12:00:00.000Z' },
        service: { type: 'string', example: 'fleet-service' },
        endpoints: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  adminTest(): {
    message: string;
    timestamp: string;
    service: string;
    endpoints: string[];
  } {
    return {
      message: 'Identity Classifications module is working',
      timestamp: new Date().toISOString(),
      service: 'fleet-service',
      endpoints: [
        'GET /v1/identity-classifications',
        'GET /v1/identity-classifications/:id',
        'POST /v1/identity-classifications',
        'PUT /v1/identity-classifications/:id',
        'DELETE /v1/identity-classifications/:id',
        'DELETE /v1/identity-classifications/:id/permanent',
        'GET /v1/identity-classifications/groups/list',
      ],
    };
  }
}
