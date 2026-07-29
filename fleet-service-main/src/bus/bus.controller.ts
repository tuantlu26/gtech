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
import { BusService } from './bus.service';
import { CreateBusDto } from './dto/create-bus.dto';
import { UpdateBusDto } from './dto/update-bus.dto';
import { UploadBusImageDto } from './dto/upload-bus-image.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import { SearchBusDto, SearchBusResult } from './dto/search-bus.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';
import { Bus } from './entities/bus.entity';
import { UploadedImage } from '../shared/services/file.service';
import { BusImageSeederService } from './bus-image-seeder.service';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('Fleet Buses')
@Auth()
@Controller({
  path: 'fleets/:fleetId/buses',
  version: '1',
})
export class BusController {
  constructor(
    private readonly busService: BusService,
    private readonly busImageSeederService: BusImageSeederService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new bus in a fleet' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: CreateBusDto })
  @ApiResponse({
    status: 201,
    description: 'The bus has been successfully created in the fleet.',
    type: Bus,
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  create(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Body() createBusDto: CreateBusDto,
  ) {
    return this.busService.create(fleetId, createBusDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all buses in a fleet' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'includeInactive',
    description: 'Include inactive buses in results (admin only)',
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Return all buses in the specified fleet.',
    type: [Bus],
  })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  findAll(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Query('includeInactive') includeInactive: boolean = true,
  ) {
    return this.busService.findAllByFleet(fleetId, includeInactive);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bus by id in a fleet' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Return the bus with the specified id in the fleet.',
    type: Bus,
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  findOne(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.busService.findOneInFleet(fleetId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a bus in a fleet' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateBusDto })
  @ApiResponse({
    status: 200,
    description: 'The bus has been successfully updated in the fleet.',
    type: Bus,
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  update(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBusDto: UpdateBusDto,
  ) {
    return this.busService.updateInFleet(fleetId, id, updateBusDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deactivate a bus from a fleet (soft delete)',
    description:
      'Deactivates a bus instead of permanently deleting it. The bus will be hidden from normal operations but can be reactivated later. This prevents issues with foreign key constraints from schedules.',
  })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'The bus has been successfully deactivated.',
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  remove(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.busService.removeFromFleet(fleetId, id);
  }

  @Put(':id/activate')
  @ApiOperation({
    summary: 'Activate a bus in a fleet',
    description:
      'Reactivates a previously deactivated bus, making it available for normal operations again.',
  })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'The bus has been successfully activated.',
    type: Bus,
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  activate(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.busService.activateBus(fleetId, id);
  }

  @Put(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate a bus in a fleet',
    description:
      'Deactivates a bus, hiding it from normal operations while preserving all data and relationships.',
  })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'The bus has been successfully deactivated.',
    type: Bus,
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  deactivate(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.busService.deactivateBus(fleetId, id);
  }

  // Image Management Endpoints

  @Post(':id/images')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload an image for a bus' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'generateWebP',
    type: 'boolean',
    required: false,
    description: 'Whether to generate WebP versions of the images',
    example: true,
  })
  @ApiBody({ type: UploadBusImageDto })
  @ApiResponse({
    status: 201,
    description: 'Image uploaded successfully with multiple sizes.',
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
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  async uploadImage(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) busId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('generateWebP') generateWebP: boolean = true,
  ): Promise<UploadedImage> {
    return this.busService.uploadBusImage(fleetId, busId, file, {
      generateWebP,
    });
  }

  @Get(':id/images')
  @ApiOperation({ summary: 'Get all images for a bus' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Return all images for the specified bus.',
    schema: {
      type: 'array',
      items: {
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
    },
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  async getBusImages(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) busId: string,
  ): Promise<UploadedImage[]> {
    return this.busService.getBusImages(fleetId, busId);
  }

  @Delete(':id/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a specific image from a bus' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'imageId',
    type: 'string',
    format: 'uuid',
    description: 'The image ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @ApiResponse({
    status: 204,
    description: 'Image deleted successfully.',
  })
  @ApiResponse({ status: 404, description: 'Bus, fleet, or image not found.' })
  async deleteImage(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) busId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ): Promise<void> {
    return this.busService.deleteBusImage(fleetId, busId, imageId);
  }

  @Delete(':id/images')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete all images from a bus' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'All images deleted successfully.',
  })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  async deleteAllImages(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) busId: string,
  ): Promise<void> {
    return this.busService.deleteAllBusImages(fleetId, busId);
  }

  @Put(':id/images/reorder')
  @ApiOperation({ summary: 'Reorder images for a bus' })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The bus ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: ReorderImagesDto })
  @ApiResponse({
    status: 200,
    description: 'Images reordered successfully.',
    schema: {
      type: 'array',
      items: {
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
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid image IDs provided.' })
  @ApiResponse({ status: 404, description: 'Bus or fleet not found.' })
  async reorderImages(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Param('id', ParseUUIDPipe) busId: string,
    @Body() reorderImagesDto: ReorderImagesDto,
  ): Promise<UploadedImage[]> {
    return this.busService.reorderBusImages(
      fleetId,
      busId,
      reorderImagesDto.imageIds,
    );
  }

  @Post('seed-images')
  @ApiOperation({ summary: 'Download and seed bus images from web' })
  @ApiResponse({
    status: 201,
    description: 'Bus images seeded successfully.',
    schema: {
      type: 'object',
      properties: {
        downloadedCount: { type: 'number' },
        processedCount: { type: 'number' },
        updatedBusesCount: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Failed to seed bus images.' })
  async seedBusImages(): Promise<{
    downloadedCount: number;
    processedCount: number;
    updatedBusesCount: number;
  }> {
    return this.busImageSeederService.seedBusImagesFromWeb();
  }

  @Get('search')
  @ApiOperation({
    summary: 'Search buses in a fleet with advanced filtering',
    description:
      'Search for buses within a specific fleet using various filters including search term, bus type, brand, seat range, price range, route-based search, and more.',
  })
  @ApiParam({
    name: 'fleetId',
    type: 'string',
    format: 'uuid',
    description: 'The fleet ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'search',
    description: 'Search term for license plate, brand, model, or description',
    required: false,
    type: String,
    example: 'Hyundai',
  })
  @ApiQuery({
    name: 'fromPlaceId',
    description: 'ID of the departure place for route-based search',
    required: false,
    type: Number,
    example: 24,
  })
  @ApiQuery({
    name: 'toPlaceId',
    description: 'ID of the arrival place for route-based search',
    required: false,
    type: Number,
    example: 27,
  })
  @ApiQuery({
    name: 'departureDate',
    description: 'Departure date for route-based search (YYYY-MM-DD format)',
    required: false,
    type: String,
    example: '2025-06-16',
  })
  @ApiQuery({
    name: 'numTickets',
    description: 'Number of tickets required for availability check',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'busTypes',
    description: 'Filter by bus types (comma-separated or multiple)',
    required: false,
    type: [String],
    example: 'chair,limousine',
  })
  @ApiQuery({
    name: 'brands',
    description: 'Filter by specific brands (comma-separated or multiple)',
    required: false,
    type: [String],
    example: 'Hyundai,Toyota',
  })
  @ApiQuery({
    name: 'minSeats',
    description: 'Minimum number of seats',
    required: false,
    type: Number,
    example: 20,
  })
  @ApiQuery({
    name: 'maxSeats',
    description: 'Maximum number of seats',
    required: false,
    type: Number,
    example: 50,
  })
  @ApiQuery({
    name: 'isActive',
    description: 'Filter by active status',
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'hasImages',
    description: 'Filter by buses that have images',
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number for pagination',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Number of items per page',
    required: false,
    type: Number,
    example: 20,
  })
  @ApiQuery({
    name: 'sortBy',
    description: 'Sort field',
    required: false,
    enum: [
      'license_plate',
      'brand',
      'model',
      'seats',
      'created_at',
      'updated_at',
    ],
    example: 'created_at',
  })
  @ApiQuery({
    name: 'sortOrder',
    description: 'Sort order',
    required: false,
    enum: ['asc', 'desc'],
    example: 'desc',
  })
  @ApiResponse({
    status: 200,
    description:
      'Return the search results with buses, pagination info, and total count.',
    schema: {
      type: 'object',
      properties: {
        buses: {
          type: 'array',
          items: { $ref: '#/components/schemas/Bus' },
        },
        total: { type: 'number', example: 150 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 20 },
        totalPages: { type: 'number', example: 8 },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Fleet not found.' })
  async searchBuses(
    @Param('fleetId', ParseUUIDPipe) fleetId: string,
    @Query() searchBusDto: SearchBusDto,
  ): Promise<SearchBusResult> {
    return this.busService.searchInFleet(fleetId, searchBusDto);
  }
}
