import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  Put,
  Req,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { BusScheduleService } from './bus-schedule.service';
import { CreateBusScheduleDto } from './dto/create-bus-schedule.dto';
import { CreateBulkBusScheduleDto } from './dto/create-bulk-bus-schedule.dto';
import { UpdateBusScheduleDto } from './dto/update-bus-schedule.dto';
import {
  SearchBusScheduleDto,
  BusScheduleWithAvailability,
} from './dto/search-bus-schedule.dto';
import { BusSchedule } from './entities/bus-schedule.entity';
import { Auth } from '../auth/decorators/auth.decorator';
import { AuthWithApiKey } from '../auth/decorators/auth.decorator';
import { FleetAccess } from '../auth/decorators/fleet-access.decorator';

@ApiTags('Bus Schedules')
// @Auth()
@Controller({
  path: 'bus-schedules',
  version: '1',
})
export class BusScheduleController {
  constructor(private readonly busScheduleService: BusScheduleService) {}

  @Post()
  @Auth()
  @ApiOperation({ summary: 'Create a new bus schedule' })
  @ApiResponse({
    status: 201,
    description: 'The bus schedule has been successfully created.',
    type: BusSchedule,
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Associated bus not found.' })
  create(@Body() createBusScheduleDto: CreateBusScheduleDto) {
    return this.busScheduleService.create(createBusScheduleDto);
  }

  @Post('bulk')
  @Auth()
  @ApiOperation({
    summary: 'Create bus schedules for multiple days',
    description:
      'Create multiple bus schedules for the same bus and route but different days of the week. Useful for creating weekly schedules.',
  })
  @ApiResponse({
    status: 201,
    description: 'The bus schedules have been successfully created.',
    type: [BusSchedule],
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Associated bus not found.' })
  createBulk(@Body() createBulkBusScheduleDto: CreateBulkBusScheduleDto) {
    return this.busScheduleService.createBulk(createBulkBusScheduleDto);
  }

  @Get()
  @Auth()
  @ApiOperation({
    summary: 'Get all bus schedules, optionally filtered by busId',
  })
  @ApiQuery({
    name: 'busId',
    description: 'Bus ID to filter by',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'includeInactive',
    description: 'Include inactive schedules in results (admin only)',
    required: false,
    type: Boolean,
    example: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Return all bus schedules or schedules for the specified bus.',
    type: [BusSchedule],
  })
  findAll(
    @Query('busId') busId?: string,
    @Query('includeInactive') includeInactive: boolean = true,
  ) {
    if (busId) {
      return this.busScheduleService.findAllByBusId(busId, includeInactive);
    }
    return this.busScheduleService.findAll(includeInactive);
  }

  @Get('search')
  @AuthWithApiKey()
  @FleetAccess()
  // @UseGuards(FleetPermissionGuard)
  @ApiOperation({
    summary: 'Search bus schedules by departure and arrival places',
    description:
      'Returns available bus schedules with remaining tickets calculation based on issued tickets. Only schedules with sufficient remaining tickets are returned. Retailers only see schedules for their assigned fleets. Supports both JWT authentication (for employees) and API key authentication (for other services).',
  })
  @ApiQuery({
    name: 'fromPlaceId',
    description: 'ID of the departure place',
    required: true,
    type: Number,
  })
  @ApiQuery({
    name: 'toPlaceId',
    description: 'ID of the arrival place',
    required: true,
    type: Number,
  })
  @ApiQuery({
    name: 'numTickets',
    description: 'Number of tickets required',
    required: true,
    type: Number,
  })
  @ApiQuery({
    name: 'departureDate',
    description: 'Departure date in YYYY-MM-DD format',
    required: true,
    type: String,
  })
  @ApiQuery({
    name: 'sortByDepartureTime',
    description: 'Sort by departure time (asc/desc)',
    required: false,
    enum: ['asc', 'desc'],
  })
  @ApiQuery({
    name: 'sortByPrice',
    description: 'Sort by drop off price (asc/desc)',
    required: false,
    enum: ['asc', 'desc'],
  })
  @ApiQuery({
    name: 'departureTimeFrom',
    description: 'Filter departure time from (HH:MM format)',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'departureTimeTo',
    description: 'Filter departure time to (HH:MM format)',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'busTypes',
    description: 'Filter by bus types (can send multiple values)',
    required: false,
    isArray: true,
    enum: ['bed', 'chair', 'limousine'],
    example: ['chair', 'limousine'],
  })
  @ApiResponse({
    status: 200,
    description:
      'Return matching bus schedules with calculated arrival times and remaining tickets availability. Only schedules with sufficient remaining tickets are included.',
    type: [BusScheduleWithAvailability],
  })
  search(
    @Query() searchBusScheduleDto: SearchBusScheduleDto,
    @Req() request: any,
  ) {
    const { user } = request;
    // If user is authenticated (JWT), use user filtering; otherwise use original method (API key)
    if (user && user.id && user.role) {
      return this.busScheduleService.searchByPlaceIdsForUser(
        searchBusScheduleDto,
        user.id,
        user.role,
      );
    }
    return this.busScheduleService.searchByPlaceIds(searchBusScheduleDto);
  }

  @Get('active')
  @Auth()
  @ApiOperation({ summary: 'Get all active bus schedules' })
  @ApiResponse({
    status: 200,
    description: 'Return all active bus schedules.',
    type: [BusSchedule],
  })
  findActiveSchedules() {
    return this.busScheduleService.findActiveSchedules();
  }

  @Get('day/:dayOfWeek')
  @Auth()
  @ApiOperation({ summary: 'Get schedules by day of week' })
  @ApiParam({
    name: 'dayOfWeek',
    description: 'Day of week (0-6, where 0 is Sunday)',
    type: Number,
  })
  @ApiQuery({
    name: 'includeInactive',
    description: 'Include inactive schedules in results (admin only)',
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Return schedules for the specified day of week.',
    type: [BusSchedule],
  })
  findByDayOfWeek(
    @Param('dayOfWeek') dayOfWeek: number,
    @Query('includeInactive') includeInactive: boolean = true,
  ) {
    return this.busScheduleService.findByDayOfWeek(dayOfWeek, includeInactive);
  }

  @Get('days')
  @Auth()
  @ApiOperation({ summary: 'Get schedules by multiple days of week' })
  @ApiQuery({
    name: 'daysOfWeek',
    description:
      'Comma-separated days of week (0-6, where 0 is Sunday). Example: 1,2,3,4,5 for weekdays',
    required: true,
    type: String,
  })
  @ApiQuery({
    name: 'includeInactive',
    description: 'Include inactive schedules in results (admin only)',
    required: false,
    type: Boolean,
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Return schedules for the specified days of week.',
    type: [BusSchedule],
  })
  findByMultipleDays(
    @Query('daysOfWeek') daysOfWeekString: string,
    @Query('includeInactive') includeInactive: boolean = true,
  ) {
    const daysOfWeek = daysOfWeekString
      .split(',')
      .map((day) => parseInt(day.trim(), 10))
      .filter((day) => !isNaN(day) && day >= 0 && day <= 6);

    return this.busScheduleService.findByMultipleDays(
      daysOfWeek,
      includeInactive,
    );
  }

  @Get(':id/availability')
  @AuthWithApiKey()
  @ApiOperation({
    summary: 'Check ticket availability for a specific bus schedule and date',
    description:
      'Returns the number of remaining tickets available for a specific bus schedule and departure date',
  })
  @ApiParam({
    name: 'id',
    description: 'Bus schedule ID',
    type: String,
    format: 'uuid',
  })
  @ApiQuery({
    name: 'departure_date',
    description: 'Departure date in YYYY-MM-DD format',
    required: true,
    type: String,
    example: '2025-07-31',
  })
  @ApiResponse({
    status: 200,
    description: 'Remaining tickets availability',
    schema: {
      type: 'object',
      properties: {
        bus_schedule_id: { type: 'string', format: 'uuid' },
        departure_date: { type: 'string', format: 'date' },
        remaining_tickets: { type: 'number' },
        total_capacity: { type: 'number' },
      },
    },
  })
  async checkAvailability(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('departure_date') departureDate: string,
  ) {
    // Validate departure date format
    if (!departureDate || !/^\d{4}-\d{2}-\d{2}$/.test(departureDate)) {
      throw new BadRequestException(
        'departure_date must be in YYYY-MM-DD format',
      );
    }

    const schedule = await this.busScheduleService.findOne(id);
    if (!schedule) {
      throw new NotFoundException(`Bus schedule with ID ${id} not found`);
    }

    const remainingTickets =
      await this.busScheduleService.calculateRemainingTickets(
        id,
        departureDate,
      );

    return {
      bus_schedule_id: id,
      departure_date: departureDate,
      remaining_tickets: remainingTickets,
      total_capacity: schedule.bus?.seats || 0,
    };
  }

  @Get(':id')
  @Auth()
  @ApiOperation({ summary: 'Get a specific bus schedule' })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({
    status: 200,
    description: 'Return the bus schedule.',
    type: BusSchedule,
  })
  @ApiResponse({ status: 404, description: 'Not found.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.busScheduleService.findOne(id);
  }

  @Put(':id')
  @Auth()
  @ApiOperation({ summary: 'Update a bus schedule' })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({
    status: 200,
    description: 'The bus schedule has been successfully updated.',
    type: BusSchedule,
  })
  @ApiResponse({ status: 404, description: 'Bus schedule not found.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBusScheduleDto: UpdateBusScheduleDto,
  ) {
    return this.busScheduleService.update(id, updateBusScheduleDto);
  }

  @Delete(':id')
  @Auth()
  @ApiOperation({
    summary: 'Deactivate a bus schedule (soft delete)',
    description:
      'Deactivates a bus schedule instead of permanently deleting it. The schedule will be hidden from normal operations but can be reactivated later.',
  })
  @ApiParam({ name: 'id', description: 'Bus schedule ID' })
  @ApiResponse({
    status: 200,
    description: 'The bus schedule has been successfully deactivated.',
  })
  @ApiResponse({ status: 404, description: 'Bus schedule not found.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.busScheduleService.deactivate(id);
  }

  @Put(':id/activate')
  @Auth()
  @ApiOperation({
    summary: 'Activate a bus schedule',
    description:
      'Reactivates a previously deactivated bus schedule, making it available for booking again.',
  })
  @ApiParam({ name: 'id', description: 'Bus schedule ID' })
  @ApiResponse({
    status: 200,
    description: 'The bus schedule has been successfully activated.',
    type: BusSchedule,
  })
  @ApiResponse({ status: 404, description: 'Bus schedule not found.' })
  activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.busScheduleService.activate(id);
  }

  @Put(':id/deactivate')
  @Auth()
  @ApiOperation({
    summary: 'Deactivate a bus schedule',
    description:
      'Deactivates a bus schedule, hiding it from booking operations while preserving all data and relationships.',
  })
  @ApiParam({ name: 'id', description: 'Bus schedule ID' })
  @ApiResponse({
    status: 200,
    description: 'The bus schedule has been successfully deactivated.',
    type: BusSchedule,
  })
  @ApiResponse({ status: 404, description: 'Bus schedule not found.' })
  deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.busScheduleService.deactivate(id);
  }

  @Get('admin/test')
  @ApiOperation({ summary: 'Test endpoint for smoke testing' })
  @ApiResponse({
    status: 200,
    description: 'Returns test message to verify the controller is working.',
  })
  test() {
    return {
      message: 'Bus Schedule Controller is working',
      timestamp: new Date().toISOString(),
      service: 'fleet-service',
      endpoints: [
        'GET /bus-schedules',
        'GET /bus-schedules/search',
        'GET /bus-schedules/active',
        'GET /bus-schedules/day/:dayOfWeek',
        'GET /bus-schedules/days?daysOfWeek=1,2,3,4,5',
        'GET /bus-schedules/:id',
        'POST /bus-schedules',
        'POST /bus-schedules/bulk',
        'PATCH /bus-schedules/:id',
        'DELETE /bus-schedules/:id',
      ],
    };
  }
}
