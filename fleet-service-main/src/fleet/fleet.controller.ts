import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FleetService } from './fleet.service';
import { CreateFleetDto } from './dto/create-fleet.dto';
import { UpdateFleetDto } from './dto/update-fleet.dto';
import { FleetQueryDto } from './dto/fleet-query.dto';
import { UploadFleetImageDto } from './dto/upload-fleet-image.dto';
import { ReorderImagesDto } from '../bus/dto/reorder-images.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';
import { Fleet } from './entities/fleet.entity';
import { UploadedImage } from '../shared/services/file.service';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('Fleets')
@Auth()
@Controller({
  path: 'fleets',
  version: '1',
})
export class FleetController {
  constructor(private readonly fleetService: FleetService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new fleet' })
  @ApiResponse({
    status: 201,
    description: 'The fleet has been successfully created.',
    type: Fleet,
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(@Body() createFleetDto: CreateFleetDto): Promise<Fleet> {
    return this.fleetService.create(createFleetDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get fleets with advanced filtering and pagination',
    description: `
    **Comprehensive Fleet Management Endpoint for Operations Tools**

    This endpoint provides advanced filtering, searching, sorting, and pagination capabilities for fleet management operations.
    Perfect for operational dashboards, admin panels, and management tools that require detailed fleet oversight.

    **Key Features:**
    - 🔍 **Text Search**: Search across fleet names and descriptions
    - 📊 **Content Filters**: Filter by image availability and policy presence
    - 📅 **Date Range Filtering**: Filter by creation and modification dates
    - 🚌 **Bus Count Analytics**: Filter and sort by fleet size
    - 📄 **Pagination**: Efficient data loading with customizable page sizes
    - 🔄 **Flexible Sorting**: Multiple sorting options with ascending/descending order
    - 📱 **Response Optimization**: Control data inclusion for performance

    **Use Cases:**
    - Fleet dashboard with real-time filtering
    - Administrative fleet management interface
    - Operational reports and analytics
    - Fleet compliance checking (policies, images)
    - Bulk operations and fleet analytics
    `,
  })
  @ApiQuery({
    name: 'search',
    description: `
    **Text Search Filter**

    Performs case-insensitive search across:
    - Fleet name
    - Fleet description
    - Fleet phone number

    Supports partial matching with automatic wildcards.
    `,
    required: false,
    type: String,
    example: 'Express',
  })
  @ApiQuery({
    name: 'phoneNumber',
    description: `
    **Phone Number Filter**

    Filter fleets by their phone number. Supports various input formats:
    - International format: +84901234567
    - National format: 0901234567
    - Local format: 901234567

    The phone number will be automatically normalized to E.164 format before searching.
    Only exact matches are returned since phone numbers are stored in E.164 format.
    `,
    required: false,
    type: String,
    example: '+84901234567',
  })
  @ApiQuery({
    name: 'hasImages',
    description: `
    **Image Availability Filter**

    Filter fleets based on image presence:
    - \`true\`: Only fleets with uploaded images
    - \`false\`: Only fleets without images
    - \`undefined\`: All fleets (no filter)

    Useful for compliance checking and content management.
    `,
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'hasPolicy',
    description: `
    **Policy Availability Filter**

    Filter fleets based on policy presence:
    - \`true\`: Only fleets with defined policies
    - \`false\`: Only fleets without policies
    - \`undefined\`: All fleets (no filter)

    Essential for regulatory compliance and policy management.
    `,
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'createdAfter',
    description: `
    **Creation Date Range Filter (Start)**

    Include only fleets created on or after this date.
    Format: ISO 8601 date string (YYYY-MM-DD)

    Combine with \`createdBefore\` for date range filtering.
    `,
    required: false,
    type: String,
    example: '2024-01-01',
  })
  @ApiQuery({
    name: 'createdBefore',
    description: `
    **Creation Date Range Filter (End)**

    Include only fleets created on or before this date.
    Format: ISO 8601 date string (YYYY-MM-DD)

    Combine with \`createdAfter\` for date range filtering.
    `,
    required: false,
    type: String,
    example: '2024-12-31',
  })
  @ApiQuery({
    name: 'updatedAfter',
    description: `
    **Modification Date Range Filter (Start)**

    Include only fleets modified on or after this date.
    Format: ISO 8601 date string (YYYY-MM-DD)

    Useful for tracking recent changes and audit trails.
    `,
    required: false,
    type: String,
    example: '2024-06-01',
  })
  @ApiQuery({
    name: 'updatedBefore',
    description: `
    **Modification Date Range Filter (End)**

    Include only fleets modified on or before this date.
    Format: ISO 8601 date string (YYYY-MM-DD)

    Useful for tracking recent changes and audit trails.
    `,
    required: false,
    type: String,
    example: '2024-12-31',
  })
  @ApiQuery({
    name: 'minBusCount',
    description: `
    **Minimum Fleet Size Filter**

    Include only fleets with at least this many buses.
    Range: 0 to unlimited

    Perfect for operational capacity analysis and fleet categorization.
    `,
    required: false,
    type: Number,
    example: 5,
  })
  @ApiQuery({
    name: 'maxBusCount',
    description: `
    **Maximum Fleet Size Filter**

    Include only fleets with at most this many buses.
    Range: 0 to unlimited

    Combine with \`minBusCount\` for precise fleet size targeting.
    `,
    required: false,
    type: Number,
    example: 50,
  })
  @ApiQuery({
    name: 'includeBusCount',
    description: `
    **Bus Count in Response**

    Controls whether to include bus count for each fleet:
    - \`true\`: Include \`busCount\` field in response
    - \`false\`: Exclude bus count (faster response)

    Adds computational overhead but provides valuable analytics.
    `,
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'includeBuses',
    description: `
    **Full Bus Details in Response**

    Controls bus data inclusion:
    - \`true\`: Include complete bus details for each fleet
    - \`false\`: Exclude bus details (faster response, smaller payload)

    Use sparingly due to significant impact on response size and performance.
    `,
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'is_active',
    description: `
    **Fleet Active Status Filter**

    Filter fleets by their active status:
    - \`true\`: Only return active fleets
    - \`false\`: Only return inactive fleets
    - \`undefined\`: Return all fleets regardless of status (default)

    This filter takes priority over the \`includeInactive\` parameter when specified.
    `,
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'includeInactive',
    description: `
    **Include Inactive Fleets (Legacy)**

    Controls whether to include deactivated fleets in results:
    - \`true\`: Include both active and inactive fleets (default)
    - \`false\`: Only include active fleets

    Note: This parameter is overridden by \`is_active\` when both are provided.
    Useful for administrative purposes and fleet management.
    `,
    required: false,
    type: Boolean,
    example: false,
  })
  @ApiQuery({
    name: 'page',
    description: `
    **Pagination: Page Number**

    Current page number for pagination.
    - Minimum: 1
    - Default: 1

    Used with \`limit\` for efficient data loading in UI components.
    `,
    required: false,
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    description: `
    **Pagination: Items Per Page**

    Number of fleets to return per page.
    - Range: 1-100
    - Default: 20
    - Recommended: 10-50 for optimal performance

    Balance between loading speed and user experience.
    `,
    required: false,
    type: Number,
    example: 20,
  })
  @ApiQuery({
    name: 'sortBy',
    description: `
    **Sorting Field**

    Field to sort results by:
    - \`name\`: Alphabetical by fleet name
    - \`created_at\`: By creation date
    - \`updated_at\`: By last modification date
    - \`bus_count\`: By number of buses in fleet

    Default: \`created_at\`
    `,
    required: false,
    enum: ['name', 'created_at', 'updated_at', 'bus_count'],
    example: 'created_at',
  })
  @ApiQuery({
    name: 'sortOrder',
    description: `
    **Sorting Direction**

    Sort order direction:
    - \`ASC\`: Ascending (A-Z, oldest first, smallest first)
    - \`DESC\`: Descending (Z-A, newest first, largest first)

    Default: \`DESC\`
    `,
    required: false,
    enum: ['ASC', 'DESC'],
    example: 'DESC',
  })
  @ApiResponse({
    status: 200,
    description: `
    **Successful Response with Filtering Results**

    Returns filtered fleet data with comprehensive pagination metadata.
    Response structure adapts based on query parameters:
    - Basic queries return simple fleet arrays
    - Filtered queries return paginated response objects
    - \`includeBusCount=true\` adds \`busCount\` to each fleet
    - \`includeBuses=true\` adds full bus details
    `,
    schema: {
      oneOf: [
        {
          title: 'Simple Response (No Filters)',
          type: 'array',
          items: { $ref: '#/components/schemas/Fleet' },
          description: 'Array of all fleets when no query parameters provided',
        },
        {
          title: 'Filtered Response (With Pagination)',
          type: 'object',
          description: 'Paginated response with filtering results',
          required: ['fleets', 'total', 'page', 'limit', 'totalPages'],
          properties: {
            fleets: {
              type: 'array',
              items: { $ref: '#/components/schemas/Fleet' },
              description: 'Array of fleets matching the filter criteria',
            },
            total: {
              type: 'number',
              description:
                'Total number of fleets matching all filter criteria',
              example: 150,
            },
            page: {
              type: 'number',
              description: 'Current page number (1-based)',
              example: 1,
            },
            limit: {
              type: 'number',
              description: 'Number of items per page',
              example: 20,
            },
            totalPages: {
              type: 'number',
              description: 'Total number of pages available',
              example: 8,
            },
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: `
    **Validation Error**

    Request parameters failed validation. Common issues:
    - Invalid date format (use YYYY-MM-DD)
    - Page number less than 1
    - Limit outside range (1-100)
    - Invalid sort field or order
    - Negative bus count values
    `,
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'array',
          items: { type: 'string' },
          example: [
            'page must be a positive number',
            'limit must not be greater than 100',
          ],
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  })
  findAll(@Query() queryDto: FleetQueryDto) {
    // If no query parameters provided, use simple findAll for backward compatibility
    const hasFilters = Object.keys(queryDto).length > 0;
    if (!hasFilters) {
      return this.fleetService.findAll();
    }

    return this.fleetService.findAllWithFilters(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a fleet by id' })
  @ApiParam({ name: 'id', description: 'Fleet ID' })
  @ApiResponse({
    status: 200,
    description: 'Return the fleet.',
    type: Fleet,
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  findOne(@Param('id') id: string): Promise<Fleet> {
    return this.fleetService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a fleet' })
  @ApiParam({ name: 'id', description: 'Fleet ID' })
  @ApiResponse({
    status: 200,
    description: 'The fleet has been successfully updated.',
    type: Fleet,
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  update(
    @Param('id') id: string,
    @Body() updateFleetDto: UpdateFleetDto,
  ): Promise<Fleet> {
    return this.fleetService.update(id, updateFleetDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deactivate a fleet (soft delete)',
    description:
      'Deactivates a fleet instead of permanently deleting it. The fleet will be hidden from normal operations but can be reactivated later. This prevents issues with foreign key constraints from buses and schedules.',
  })
  @ApiParam({ name: 'id', description: 'Fleet ID' })
  @ApiResponse({
    status: 200,
    description: 'The fleet has been successfully deactivated.',
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  remove(@Param('id') id: string): Promise<void> {
    return this.fleetService.remove(id);
  }

  @Put(':id/activate')
  @ApiOperation({
    summary: 'Activate a fleet',
    description:
      'Reactivates a previously deactivated fleet, making it available for normal operations again.',
  })
  @ApiParam({ name: 'id', description: 'Fleet ID' })
  @ApiResponse({
    status: 200,
    description: 'The fleet has been successfully activated.',
    type: Fleet,
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  activate(@Param('id') id: string): Promise<Fleet> {
    return this.fleetService.activate(id);
  }

  @Put(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate a fleet',
    description:
      'Deactivates a fleet, hiding it from normal operations while preserving all data and relationships.',
  })
  @ApiParam({ name: 'id', description: 'Fleet ID' })
  @ApiResponse({
    status: 200,
    description: 'The fleet has been successfully deactivated.',
    type: Fleet,
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  deactivate(@Param('id') id: string): Promise<Fleet> {
    return this.fleetService.deactivate(id);
  }

  // Image Management Endpoints

  @Post(':id/images')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload an image for a fleet',
    description:
      'Upload and process an image for a specific fleet. This will replace any existing images as each fleet can only have one image. The image will be automatically resized to multiple formats (thumbnail, small, medium, large) and optionally converted to WebP format for better compression. Supported formats: JPEG, PNG, WebP. Maximum file size: 10MB.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the fleet to upload the image to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'generateWebP',
    type: 'boolean',
    required: false,
    description:
      'Whether to generate WebP versions of the images for better compression and modern browser support',
    example: true,
  })
  @ApiBody({
    type: UploadFleetImageDto,
    description:
      'The image file to upload. Must be a valid image file (JPEG, PNG, WebP).',
  })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully with multiple sizes and formats.',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Unique identifier for the uploaded image',
          example: 'img_123e4567-e89b-12d3-a456-426614174001',
        },
        originalName: {
          type: 'string',
          description: 'Original filename of the uploaded image',
          example: 'fleet-photo.jpg',
        },
        sizes: {
          type: 'object',
          description: 'URLs for different sizes of the processed image',
          properties: {
            thumbnail: {
              type: 'string',
              description: 'URL for thumbnail version (150x150px)',
              example:
                'https://cdn.example.com/fleets/123e4567/thumbnail_1640995200000.jpg',
            },
            small: {
              type: 'string',
              description: 'URL for small version (300x300px)',
              example:
                'https://cdn.example.com/fleets/123e4567/small_1640995200000.jpg',
            },
            medium: {
              type: 'string',
              description: 'URL for medium version (600x600px)',
              example:
                'https://cdn.example.com/fleets/123e4567/medium_1640995200000.jpg',
            },
            large: {
              type: 'string',
              description: 'URL for large version (1200x1200px)',
              example:
                'https://cdn.example.com/fleets/123e4567/large_1640995200000.jpg',
            },
            original: {
              type: 'string',
              description: 'URL for original uploaded image',
              example:
                'https://cdn.example.com/fleets/123e4567/original_1640995200000.jpg',
            },
          },
        },
        uploadedAt: {
          type: 'string',
          format: 'date-time',
          description: 'Timestamp when the image was uploaded',
          example: '2024-03-20T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad request - Invalid file format, file too large, or upload failed.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example:
            'Invalid file format. Only JPEG, PNG, and WebP files are allowed.',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Fleet not found with the specified ID.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          type: 'string',
          example:
            'Fleet with ID 123e4567-e89b-12d3-a456-426614174000 not found',
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async uploadImage(
    @Param('id', ParseUUIDPipe) fleetId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    return this.fleetService.uploadFleetImage(fleetId, file, {
      generateWebP,
    });
  }

  @Get(':id/images')
  @ApiOperation({
    summary: 'Get the image for a fleet',
    description:
      'Retrieve the uploaded image for a specific fleet, including URLs for all available sizes and formats. Each fleet can only have one image.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the fleet to retrieve images for',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved all images for the specified fleet.',
    schema: {
      type: 'array',
      description: 'Array of fleet images with different sizes and formats',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Unique identifier for the image',
            example: 'img_123e4567-e89b-12d3-a456-426614174001',
          },
          originalName: {
            type: 'string',
            description: 'Original filename of the uploaded image',
            example: 'fleet-photo.jpg',
          },
          sizes: {
            type: 'object',
            description: 'URLs for different sizes of the image',
            properties: {
              thumbnail: {
                type: 'string',
                description: 'URL for thumbnail version (150x150px)',
                example:
                  'https://cdn.example.com/fleets/123e4567/thumbnail_1640995200000.jpg',
              },
              small: {
                type: 'string',
                description: 'URL for small version (300x300px)',
                example:
                  'https://cdn.example.com/fleets/123e4567/small_1640995200000.jpg',
              },
              medium: {
                type: 'string',
                description: 'URL for medium version (600x600px)',
                example:
                  'https://cdn.example.com/fleets/123e4567/medium_1640995200000.jpg',
              },
              large: {
                type: 'string',
                description: 'URL for large version (1200x1200px)',
                example:
                  'https://cdn.example.com/fleets/123e4567/large_1640995200000.jpg',
              },
              original: {
                type: 'string',
                description: 'URL for original uploaded image',
                example:
                  'https://cdn.example.com/fleets/123e4567/original_1640995200000.jpg',
              },
            },
          },
          uploadedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Timestamp when the image was uploaded',
            example: '2024-03-20T10:00:00.000Z',
          },
        },
      },
      example: [
        {
          id: 'img_123e4567-e89b-12d3-a456-426614174001',
          originalName: 'fleet-photo-1.jpg',
          sizes: {
            thumbnail:
              'https://cdn.example.com/fleets/123e4567/thumbnail_1640995200000.jpg',
            small:
              'https://cdn.example.com/fleets/123e4567/small_1640995200000.jpg',
            medium:
              'https://cdn.example.com/fleets/123e4567/medium_1640995200000.jpg',
            large:
              'https://cdn.example.com/fleets/123e4567/large_1640995200000.jpg',
            original:
              'https://cdn.example.com/fleets/123e4567/original_1640995200000.jpg',
          },
          uploadedAt: '2024-03-20T10:00:00.000Z',
        },
        {
          id: 'img_123e4567-e89b-12d3-a456-426614174002',
          originalName: 'fleet-photo-2.jpg',
          sizes: {
            thumbnail:
              'https://cdn.example.com/fleets/123e4567/thumbnail_1640995260000.jpg',
            small:
              'https://cdn.example.com/fleets/123e4567/small_1640995260000.jpg',
            medium:
              'https://cdn.example.com/fleets/123e4567/medium_1640995260000.jpg',
            large:
              'https://cdn.example.com/fleets/123e4567/large_1640995260000.jpg',
            original:
              'https://cdn.example.com/fleets/123e4567/original_1640995260000.jpg',
          },
          uploadedAt: '2024-03-20T10:01:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 404,
    description: 'Fleet not found with the specified ID.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          type: 'string',
          example:
            'Fleet with ID 123e4567-e89b-12d3-a456-426614174000 not found',
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async getFleetImages(
    @Param('id', ParseUUIDPipe) fleetId: string,
  ): Promise<UploadedImage[]> {
    return this.fleetService.getFleetImages(fleetId);
  }

  @Delete(':id/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a specific image from a fleet',
    description:
      'Permanently delete a specific image from a fleet. This will remove the image from cloud storage and the database. This action cannot be undone.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the fleet containing the image',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'imageId',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the image to delete',
    example: 'img_123e4567-e89b-12d3-a456-426614174001',
  })
  @ApiResponse({
    status: 204,
    description: 'Image deleted successfully. No content returned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 404,
    description: 'Fleet or image not found.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          oneOf: [
            {
              type: 'string',
              example:
                'Fleet with ID 123e4567-e89b-12d3-a456-426614174000 not found',
            },
            {
              type: 'string',
              example:
                'Image with ID img_123e4567-e89b-12d3-a456-426614174001 not found',
            },
            { type: 'string', example: 'No images found for this fleet' },
          ],
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async deleteImage(
    @Param('id', ParseUUIDPipe) fleetId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ): Promise<void> {
    return this.fleetService.deleteFleetImage(fleetId, imageId);
  }

  @Delete(':id/images')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete all images from a fleet',
    description:
      'Permanently delete ALL images from a fleet. This will remove all images from cloud storage and the database. This action cannot be undone and should be used with caution.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the fleet to delete all images from',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'All images deleted successfully. No content returned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 404,
    description: 'Fleet not found.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          type: 'string',
          example:
            'Fleet with ID 123e4567-e89b-12d3-a456-426614174000 not found',
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async deleteAllImages(
    @Param('id', ParseUUIDPipe) fleetId: string,
  ): Promise<void> {
    return this.fleetService.deleteAllFleetImages(fleetId);
  }

  @Put(':id/images/reorder')
  @ApiOperation({
    summary: 'Reorder images for a fleet',
    description:
      'Change the display order of images for a fleet. Note: Currently each fleet supports only one image, so this endpoint has limited functionality but is maintained for future compatibility. Provide an array of image IDs in the desired order. All existing image IDs must be included in the request.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the fleet to reorder images for',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: ReorderImagesDto,
    description:
      'Array of image IDs in the desired display order. All existing image IDs must be included.',
    examples: {
      reorderExample: {
        summary: 'Reorder fleet images',
        description: 'Example of reordering 3 fleet images',
        value: {
          imageIds: [
            'img_123e4567-e89b-12d3-a456-426614174003',
            'img_123e4567-e89b-12d3-a456-426614174001',
            'img_123e4567-e89b-12d3-a456-426614174002',
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description:
      'Images reordered successfully. Returns the images in their new order.',
    schema: {
      type: 'array',
      description: 'Array of fleet images in their new order',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Unique identifier for the image',
            example: 'img_123e4567-e89b-12d3-a456-426614174001',
          },
          originalName: {
            type: 'string',
            description: 'Original filename of the uploaded image',
            example: 'fleet-photo.jpg',
          },
          sizes: {
            type: 'object',
            description: 'URLs for different sizes of the image',
            properties: {
              thumbnail: { type: 'string' },
              small: { type: 'string' },
              medium: { type: 'string' },
              large: { type: 'string' },
              original: { type: 'string' },
            },
          },
          uploadedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Timestamp when the image was uploaded',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid image IDs or missing images.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          oneOf: [
            {
              type: 'string',
              example: 'Invalid image IDs: img_invalid-id-1, img_invalid-id-2',
            },
            {
              type: 'string',
              example: 'All image IDs must be provided for reordering',
            },
          ],
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 404,
    description: 'Fleet not found or no images exist.',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          oneOf: [
            {
              type: 'string',
              example:
                'Fleet with ID 123e4567-e89b-12d3-a456-426614174000 not found',
            },
            { type: 'string', example: 'No images found for this fleet' },
          ],
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  async reorderImages(
    @Param('id', ParseUUIDPipe) fleetId: string,
    @Body() reorderImagesDto: ReorderImagesDto,
  ): Promise<UploadedImage[]> {
    return this.fleetService.reorderFleetImages(
      fleetId,
      reorderImagesDto.imageIds,
    );
  }

  @Get('admin/test')
  @ApiOperation({
    summary: 'Test endpoint for fleet filtering functionality',
    description:
      'Returns test information about the fleet filtering capabilities for operations tool',
  })
  @ApiResponse({
    status: 200,
    description: 'Fleet filtering test information',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        version: { type: 'string' },
        filteringCapabilities: {
          type: 'object',
          properties: {
            searchFilters: { type: 'array', items: { type: 'string' } },
            dateFilters: { type: 'array', items: { type: 'string' } },
            busCountFilters: { type: 'array', items: { type: 'string' } },
            contentFilters: { type: 'array', items: { type: 'string' } },
            sortingOptions: { type: 'array', items: { type: 'string' } },
            paginationSupport: { type: 'boolean' },
          },
        },
        exampleUsage: {
          type: 'object',
          properties: {
            basicSearch: { type: 'string' },
            advancedFiltering: { type: 'string' },
            operationTool: { type: 'string' },
          },
        },
      },
    },
  })
  test() {
    return {
      message: 'Fleet filtering system is operational',
      version: '1.0.0',
      filteringCapabilities: {
        searchFilters: ['search by name', 'search by description'],
        dateFilters: [
          'createdAfter',
          'createdBefore',
          'updatedAfter',
          'updatedBefore',
        ],
        busCountFilters: ['minBusCount', 'maxBusCount', 'includeBusCount'],
        contentFilters: ['hasImages', 'hasPolicy'],
        sortingOptions: ['name', 'created_at', 'updated_at', 'bus_count'],
        paginationSupport: true,
      },
      exampleUsage: {
        basicSearch: 'GET /v1/fleets?search=Express&page=1&limit=10',
        advancedFiltering:
          'GET /v1/fleets?hasImages=true&minBusCount=5&sortBy=name&sortOrder=ASC',
        operationTool:
          'GET /v1/fleets?createdAfter=2024-01-01&includeBusCount=true&includeBuses=false',
      },
    };
  }
}
