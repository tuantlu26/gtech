import {
  Controller,
  Get,
  Param,
  Query,
  Patch,
  Body,
  Request,
  Post,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TicketService, TicketQueryResult } from './ticket.service';
import { GetTicketsQueryDto } from './dto/ticket-query.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import {
  CreateReservedTicketsDto,
  CreateReservedTicketsResponse,
  ActivateTicketsResponse,
} from './dto/create-reserved-tickets.dto';
import { ReservationCleanupService } from './reservation-cleanup.service';
import { TicketListResponseDto } from './dto/ticket-response.dto';
import { FleetTicket } from './entities/fleet-ticket.entity';
import { Roles } from '../auth/decorators/roles.decorator';
import { Auth } from '../auth/decorators/auth.decorator';
import { AuthWithApiKey } from '../auth/decorators/auth.decorator';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';

@ApiTags('Tickets')
@Controller('tickets')
export class TicketController {
  constructor(
    private readonly ticketService: TicketService,
    private readonly reservationCleanupService: ReservationCleanupService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all tickets',
    description: `
      Retrieve all tickets with filtering and pagination.

      **Access Control:**
      - Admin/Manager: Can see all tickets in the system
      - Retailer: Can only see tickets from fleets they are assigned to
      - Other roles: No access

      **Filters:**
      - Status: Filter by ticket status (active, cancelled, used)
      - Date Range: Filter by created_at date range
      - Payment Method: Filter by sale_channel (online, counter)
      - Issuer: Filter by tickets issued by a specific employee
      - Search: Search by ticket number, customer name, phone, or email

      **Search Parameters:**
      - ticket_number: Search by specific ticket number
      - customer_name: Search by customer name (partial match)
      - customer_phone: Search by customer phone number
      - customer_email: Search by customer email
      - search: General search across all customer fields
      - issued_by_employee_id: Filter by tickets issued by a specific employee
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'List of tickets with pagination info',
    type: TicketListResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @Auth()
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.RETAILER)
  async findAll(
    @Query() queryDto: GetTicketsQueryDto,
    @Request() req: any,
  ): Promise<TicketQueryResult> {
    const { user } = req;
    return this.ticketService.findAll(queryDto, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get ticket by ID',
    description: `
      Retrieve a specific ticket by its ID.

      **Access Control:**
      - Admin/Manager: Can see any ticket
      - Retailer: Can only see tickets from fleets they are assigned to
    `,
  })
  @ApiParam({
    name: 'id',
    description: 'Ticket ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket details',
    type: FleetTicket,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @Auth()
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.RETAILER)
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<FleetTicket> {
    const { user } = req;
    return this.ticketService.findOne(id, user.id, user.role);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update ticket',
    description: `
      Update a ticket's information.

      **Access Control:**
      - Admin/Manager: Can update any ticket
      - Retailer: Can only update tickets from fleets they are assigned to
    `,
  })
  @ApiParam({
    name: 'id',
    description: 'Ticket ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Updated ticket',
    type: FleetTicket,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @Auth()
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER, EmployeeRole.RETAILER)
  async update(
    @Param('id') id: string,
    @Body() updateTicketDto: UpdateTicketDto,
    @Request() req: any,
  ): Promise<FleetTicket> {
    const { user } = req;
    return this.ticketService.update(id, updateTicketDto, user.id, user.role);
  }

  @Get('/test/admin')
  @ApiOperation({
    summary: 'Admin test endpoint',
    description: 'Smoke test endpoint for admin access to ticket module',
  })
  @ApiResponse({ status: 200, description: 'Test successful' })
  @Auth()
  @Roles(EmployeeRole.ADMIN)
  async adminTest(): Promise<{ message: string; timestamp: string }> {
    return {
      message: 'Ticket module admin test successful',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('reserve')
  @AuthWithApiKey()
  @ApiOperation({ summary: 'Create reserved tickets for a booking order' })
  @ApiResponse({
    status: 201,
    description: 'Tickets reserved successfully',
    type: CreateReservedTicketsResponse,
  })
  async createReservedTickets(
    @Body() createReservedTicketsDto: CreateReservedTicketsDto,
  ): Promise<CreateReservedTicketsResponse> {
    return this.ticketService.createReservedTickets(createReservedTicketsDto);
  }

  @Patch('activate/:reservationReference')
  @AuthWithApiKey()
  @ApiOperation({
    summary: 'Activate reserved tickets after payment confirmation',
  })
  @ApiParam({
    name: 'reservationReference',
    description: 'Reservation reference',
  })
  @ApiResponse({
    status: 200,
    description: 'Tickets activated successfully',
    type: ActivateTicketsResponse,
  })
  async activateReservedTickets(
    @Param('reservationReference') reservationReference: string,
  ): Promise<ActivateTicketsResponse> {
    return this.ticketService.activateReservedTickets(reservationReference);
  }

  @Patch('cancel-reservation/:reservationReference')
  @AuthWithApiKey()
  @ApiOperation({ summary: 'Cancel reserved tickets' })
  @ApiParam({
    name: 'reservationReference',
    description: 'Reservation reference',
  })
  @ApiResponse({
    status: 200,
    description: 'Reservation cancelled successfully',
  })
  async cancelReservation(
    @Param('reservationReference') reservationReference: string,
  ): Promise<{ success: boolean }> {
    return this.ticketService.cancelReservation(reservationReference);
  }

  @Get('cleanup/stats')
  @ApiOperation({ summary: 'Get reservation cleanup statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  @Auth()
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  async getReservationStats(): Promise<{
    totalReserved: number;
    expiredCount: number;
    activeCount: number;
  }> {
    return this.reservationCleanupService.getReservationStats();
  }

  @Post('cleanup/manual')
  @ApiOperation({ summary: 'Manually trigger reservation cleanup' })
  @ApiResponse({ status: 200, description: 'Cleanup triggered successfully' })
  @Auth()
  @Roles(EmployeeRole.ADMIN)
  async manualCleanup(): Promise<{
    success: boolean;
    cleanedCount: number;
    message: string;
  }> {
    return this.reservationCleanupService.manualCleanup();
  }
}
