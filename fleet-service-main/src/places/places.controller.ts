import {
  Controller,
  Get,
  Post,
  Query,
  Logger,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PlacesService } from './places.service';
import { PlaceDto } from './dto/place.dto';
import { PlaceWithSchedulesDto } from './dto/place-with-schedules.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { FleetAccess } from '../auth/decorators/fleet-access.decorator';
import { FleetPermissionGuard } from '../auth/guards/fleet-permission.guard';

@ApiTags('places')
@Auth()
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

  @Get('with-schedules')
  @FleetAccess()
  @UseGuards(FleetPermissionGuard)
  @ApiOperation({
    summary:
      'Get all places with their bus schedules filtered by user fleet access',
  })
  @ApiQuery({
    name: 'departureDate',
    required: false,
    description: 'Departure date in YYYY-MM-DD format. Defaults to today.',
    example: '2024-12-26',
  })
  @ApiResponse({
    status: 200,
    description:
      'Returns a list of places that have bus schedules, including the schedules with fleet information.',
    type: [PlaceWithSchedulesDto],
  })
  async findAllWithSchedules(
    @Req() request: any,
    @Query('departureDate') departureDate?: string,
  ): Promise<PlaceWithSchedulesDto[]> {
    this.logger.log(
      `Received request to find all places with their bus schedules for date: ${departureDate || 'today'}`,
    );
    const { user } = request;
    return this.placesService.findAllWithSchedulesForUser(
      departureDate,
      user.id,
      user.role,
    );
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
  @Public()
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
