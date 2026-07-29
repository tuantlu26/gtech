import { Controller, Get, Query, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BookingSearchDto } from './dto/booking-search.dto';
import {
  MicroserviceClientService,
  TransportSchedule,
} from '../shared/services/microservice-client.service';

@ApiTags('Booking')
@Controller({
  path: 'booking',
  version: '1',
})
export class BookingController {
  private readonly logger = new Logger(BookingController.name);

  constructor(private readonly microserviceClient: MicroserviceClientService) {}

  @Get('search')
  @ApiOperation({
    summary: 'Search for available bus schedules',
    description:
      'Search for bus schedules from transport service with filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Bus schedules retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          departure_time: { type: 'string' },
          arrival_time: { type: 'string' },
          price: { type: 'number', nullable: true },
          available_seats: { type: 'number' },
          remainingTickets: { type: 'number' },
          bus: {
            type: 'object',
            properties: {
              license_plate: { type: 'string' },
              brand: { type: 'string' },
              model: { type: 'string' },
              bus_type: { type: 'string' },
              seats: { type: 'number' },
            },
          },
          departure_place: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              name: { type: 'string' },
              code: { type: 'string' },
            },
          },
          dropoffs: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                location_name: { type: 'string' },
                duration_minutes: { type: 'number' },
                ticket_price: { type: 'number' },
                arrival_place: {
                  type: 'object',
                  properties: {
                    id: { type: 'number' },
                    name: { type: 'string' },
                    code: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid search parameters',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async searchSchedules(@Query() searchDto: BookingSearchDto) {
    this.logger.log(`Searching bus schedules`, {
      fromPlaceId: searchDto.fromPlaceId,
      toPlaceId: searchDto.toPlaceId,
      fromPlaceName: searchDto.fromPlaceName,
      toPlaceName: searchDto.toPlaceName,
      departureDate: searchDto.departureDate,
      numTickets: searchDto.numTickets,
    });

    try {
      // Transform DTO to transport service params (excluding display names)
      const transportParams = {
        fromPlaceId: searchDto.fromPlaceId,
        toPlaceId: searchDto.toPlaceId,
        departureDate: searchDto.departureDate,
        numTickets: searchDto.numTickets,
        ...(searchDto.departureTimeFrom && {
          departureTimeFrom: searchDto.departureTimeFrom,
        }),
        ...(searchDto.departureTimeTo && {
          departureTimeTo: searchDto.departureTimeTo,
        }),
        ...(searchDto.busTypes && { busTypes: searchDto.busTypes }),
      };

      const schedules =
        await this.microserviceClient.searchBusSchedules(transportParams);

      this.logger.log(
        `Found ${schedules.length} schedules from transport service`,
      );

      return schedules;
    } catch (error) {
      this.logger.error('Failed to search bus schedules', {
        error: error.message,
        searchParams: searchDto,
      });

      return [];
    }
  }

  @Get('schedule/:id')
  @ApiOperation({
    summary: 'Get schedule details by ID',
    description: 'Retrieve detailed information about a specific bus schedule',
  })
  @ApiResponse({
    status: 200,
    description: 'Schedule details retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Schedule not found',
  })
  async getScheduleById(
    @Query('id') id: string,
  ): Promise<TransportSchedule | null> {
    this.logger.log(`Fetching schedule details for ID: ${id}`);

    try {
      const schedule =
        await this.microserviceClient.getTransportScheduleById(id);
      return schedule;
    } catch (error) {
      this.logger.error(`Failed to fetch schedule ${id}`, {
        error: error.message,
      });
      return null;
    }
  }

  @Get('availability/:scheduleId')
  @ApiOperation({
    summary: 'Check schedule availability',
    description:
      'Check if tickets are available for a specific schedule and date',
  })
  @ApiResponse({
    status: 200,
    description: 'Availability checked successfully',
  })
  async checkAvailability(
    @Query('scheduleId') scheduleId: string,
    @Query('date') date: string,
    @Query('tickets') tickets: number,
  ) {
    this.logger.log(`Checking availability for schedule ${scheduleId}`, {
      date,
      tickets,
    });

    try {
      const availability =
        await this.microserviceClient.checkTransportAvailability(
          scheduleId,
          date,
          tickets,
        );
      return availability;
    } catch (error) {
      this.logger.error(`Failed to check availability for ${scheduleId}`, {
        error: error.message,
      });
      return { available: false, remainingTickets: 0 };
    }
  }
}
