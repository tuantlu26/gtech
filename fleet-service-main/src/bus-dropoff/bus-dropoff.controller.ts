import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
  Put,
  Patch,
} from '@nestjs/common';
import { BusDropOffService } from './bus-dropoff.service';
import { CreateBusDropOffDto } from './dto/create-bus-dropoff.dto';
import { UpdateBusDropOffDto } from './dto/update-bus-dropoff.dto';
import { ReorderDropoffsDto } from './dto/reorder-dropoffs.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { BusDropOff } from './entities/bus-dropoff.entity';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('Bus Dropoffs')
@Auth()
@Controller({
  path: 'buses/:busId/schedules/:scheduleId/dropoffs',
  version: '1',
})
export class BusDropOffController {
  constructor(private readonly busDropOffService: BusDropOffService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new dropoff location for a bus schedule' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiResponse({
    status: 201,
    description: 'The dropoff location has been successfully created.',
    type: BusDropOff,
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Bus or schedule not found.' })
  create(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Body() createBusDropOffDto: CreateBusDropOffDto,
  ): Promise<BusDropOff> {
    return this.busDropOffService.create(
      busId,
      scheduleId,
      createBusDropOffDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all dropoff locations for a bus schedule' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiQuery({
    name: 'departureDate',
    description:
      'Departure date in YYYY-MM-DD format for arrival time calculation',
    required: false,
    example: '2024-12-25',
  })
  @ApiResponse({
    status: 200,
    description:
      'Return all dropoff locations for the specified schedule with calculated arrival times.',
    type: [BusDropOff],
  })
  @ApiResponse({ status: 404, description: 'Bus or schedule not found.' })
  findAll(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Query('departureDate') departureDate?: string,
  ): Promise<BusDropOff[]> {
    if (departureDate) {
      return this.busDropOffService.findAllByScheduleIdWithArrivalTimes(
        busId,
        scheduleId,
        departureDate,
      );
    }
    return this.busDropOffService.findAllByScheduleId(busId, scheduleId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific dropoff location' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiParam({ name: 'id', description: 'Dropoff location ID' })
  @ApiResponse({
    status: 200,
    description: 'Return the dropoff location.',
    type: BusDropOff,
  })
  @ApiResponse({ status: 404, description: 'Dropoff location not found.' })
  findOne(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BusDropOff> {
    return this.busDropOffService.findOneByScheduleId(busId, scheduleId, id);
  }

  @Get(':id/arrival-time/:departureDate')
  @ApiOperation({
    summary: 'Calculate arrival time for a specific dropoff and departure date',
  })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiParam({ name: 'id', description: 'Dropoff location ID' })
  @ApiParam({
    name: 'departureDate',
    description: 'Departure date in YYYY-MM-DD format',
    example: '2024-12-25',
  })
  @ApiResponse({
    status: 200,
    description: 'Return detailed arrival time information for the dropoff.',
  })
  @ApiResponse({ status: 404, description: 'Dropoff location not found.' })
  calculateArrivalTime(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('departureDate') departureDate: string,
  ) {
    return this.busDropOffService.calculateArrivalDateTime(
      busId,
      scheduleId,
      id,
      departureDate,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a dropoff location' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiParam({ name: 'id', description: 'Dropoff location ID' })
  @ApiResponse({
    status: 200,
    description: 'The dropoff location has been successfully updated.',
    type: BusDropOff,
  })
  @ApiResponse({ status: 404, description: 'Dropoff location not found.' })
  update(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBusDropOffDto: UpdateBusDropOffDto,
  ): Promise<BusDropOff> {
    return this.busDropOffService.updateByScheduleId(
      busId,
      scheduleId,
      id,
      updateBusDropOffDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a dropoff location' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiParam({ name: 'id', description: 'Dropoff location ID' })
  @ApiResponse({
    status: 200,
    description: 'The dropoff location has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Dropoff location not found.' })
  remove(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<BusDropOff> {
    return this.busDropOffService.removeByScheduleId(busId, scheduleId, id);
  }

  @Post('reorder')
  @ApiOperation({ summary: 'Reorder dropoff locations for a bus schedule' })
  @ApiParam({ name: 'busId', description: 'Bus ID' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiBody({ type: ReorderDropoffsDto })
  @ApiResponse({
    status: 200,
    description: 'Dropoffs reordered successfully.',
    type: [BusDropOff],
  })
  @ApiResponse({ status: 400, description: 'Invalid dropoff IDs provided.' })
  @ApiResponse({
    status: 404,
    description: 'Bus, schedule, or dropoffs not found.',
  })
  async reorderDropoffs(
    @Param('busId', ParseUUIDPipe) busId: string,
    @Param('scheduleId', ParseUUIDPipe) scheduleId: string,
    @Body() reorderDropoffsDto: ReorderDropoffsDto,
  ): Promise<BusDropOff[]> {
    return this.busDropOffService.reorderDropoffs(
      busId,
      scheduleId,
      reorderDropoffsDto.dropoffIds,
    );
  }
}
