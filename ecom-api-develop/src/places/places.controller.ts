import { Controller, Get, Post, Query, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PlacesService } from './places.service';
import { PlaceDto } from './dto/place.dto';

@ApiTags('places')
@Controller({
  path: 'places',
  version: '1',
})
export class PlacesController {
  private readonly logger = new Logger(PlacesController.name);

  constructor(private readonly placesService: PlacesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all places' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of all places.',
    type: [PlaceDto],
  })
  async findAll(): Promise<PlaceDto[]> {
    this.logger.log('Received request to find all places');
    return this.placesService.findAll();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search for places by name or tag' })
  @ApiQuery({
    name: 'term',
    required: true,
    description: 'The search term to look for in place names or tags.',
    example: 'Hanoi',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of matching places.',
    type: [PlaceDto],
  })
  @ApiResponse({ status: 400, description: 'Search term is missing.' })
  async search(@Query('term') term: string): Promise<PlaceDto[]> {
    this.logger.log(`Received request to search places with term: ${term}`);
    if (!term) {
      // This case should ideally be handled by validation or a guard
      // For now, returning all as per existing logic, Swagger doc indicates 400 if term is missing
      this.logger.warn('Search term is missing, returning all places.');
      return this.placesService.findAll();
    }
    return this.placesService.search(term);
  }

  @Post('seed')
  @ApiOperation({
    summary: 'Reloads place data from the JSON file',
    description:
      'This endpoint is used to (re)initialize the places data in the service. It reads from the places.json file.',
  })
  @ApiResponse({
    status: 201, // Or 200 if you prefer for a non-resource creation action
    description: 'Data reloaded successfully.',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Places data reloaded successfully.',
        },
        count: { type: 'number', example: 100 },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to load or parse places data.',
  })
  async seedData(): Promise<{ message: string; count: number }> {
    this.logger.log('Received request to seed places data');
    return this.placesService.seedData();
  }

  /**
   * Admin test endpoint for smoke testing.
   */
  @Get('admin/test')
  @ApiOperation({ summary: 'Admin test endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Confirms the places module is working.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Places module is working' },
      },
    },
  })
  adminTest(): { message: string } {
    this.logger.log('Admin test endpoint called');
    return { message: 'Places module is working' };
  }
}
