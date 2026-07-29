import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, Brackets } from 'typeorm';
import { FleetTicket, TicketStatus } from './entities/fleet-ticket.entity';
import { GetTicketsQueryDto } from './dto/ticket-query.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import {
  CreateReservedTicketsDto,
  CreateReservedTicketsResponse,
  ActivateTicketsResponse,
  ReservedTicketResponseDto,
} from './dto/create-reserved-tickets.dto';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';

export interface TicketQueryResult {
  tickets: FleetTicket[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class TicketService {
  constructor(
    @InjectRepository(FleetTicket)
    private readonly ticketRepository: Repository<FleetTicket>,
    @InjectRepository(BusSchedule)
    private readonly busScheduleRepository: Repository<BusSchedule>,
    @InjectRepository(BusDropOff)
    private readonly busDropOffRepository: Repository<BusDropOff>,
    private readonly employeeFleetService: EmployeeFleetService,
  ) {}

  /**
   * Get all tickets with filtering and role-based access control
   */
  async findAll(
    queryDto: GetTicketsQueryDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<TicketQueryResult> {
    const {
      page = 1,
      limit = 20,
      sort_by = 'created_at',
      sort_order = 'DESC',
    } = queryDto;

    const queryBuilder = this.ticketRepository
      .createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.bus_schedule', 'bus_schedule')
      .leftJoinAndSelect('bus_schedule.bus', 'bus')
      .leftJoinAndSelect('bus.fleet', 'fleet')
      .leftJoinAndSelect('bus_schedule.departure_place', 'departure_place')
      .leftJoinAndSelect('ticket.dropoff', 'dropoff')
      .leftJoinAndSelect('dropoff.arrival_place', 'arrival_place')
      .leftJoinAndSelect('ticket.order', 'order')
      .leftJoinAndSelect('ticket.issued_by_employee', 'issued_by_employee')
      .leftJoinAndSelect('ticket.issued_by_fleet', 'issued_by_fleet');

    // Apply role-based access control
    await this.applyRoleBasedFilters(
      queryBuilder,
      userId,
      userRole,
      queryDto.fleet_id,
      queryDto.issued_by_employee_id,
    );

    // Apply filters
    this.applyFilters(queryBuilder, queryDto);

    // Apply sorting
    this.applySorting(queryBuilder, sort_by, sort_order);

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const tickets = await queryBuilder.getMany();

    return {
      tickets,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a specific ticket by ID with role-based access control
   */
  async findOne(
    id: string,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<FleetTicket> {
    const queryBuilder = this.ticketRepository
      .createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.bus_schedule', 'bus_schedule')
      .leftJoinAndSelect('bus_schedule.bus', 'bus')
      .leftJoinAndSelect('bus.fleet', 'fleet')
      .leftJoinAndSelect('bus_schedule.departure_place', 'departure_place')
      .leftJoinAndSelect('ticket.dropoff', 'dropoff')
      .leftJoinAndSelect('dropoff.arrival_place', 'arrival_place')
      .leftJoinAndSelect('ticket.order', 'order')
      .leftJoinAndSelect('ticket.issued_by_employee', 'issued_by_employee')
      .leftJoinAndSelect('ticket.issued_by_fleet', 'issued_by_fleet')
      .where('ticket.id = :id', { id });

    // Apply role-based access control
    await this.applyRoleBasedFilters(
      queryBuilder,
      userId,
      userRole,
      undefined,
      undefined,
    );

    const ticket = await queryBuilder.getOne();

    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }

    return ticket;
  }

  /**
   * Update a ticket with role-based access control
   */
  async update(
    id: string,
    updateTicketDto: UpdateTicketDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<FleetTicket> {
    // First, check if the user can access this ticket
    await this.findOne(id, userId, userRole);

    // Update the ticket
    await this.ticketRepository.update(id, updateTicketDto);

    // Return the updated ticket
    return this.findOne(id, userId, userRole);
  }

  /**
   * Apply role-based access control filters
   */
  private async applyRoleBasedFilters(
    queryBuilder: SelectQueryBuilder<FleetTicket>,
    userId: string,
    userRole: EmployeeRole,
    fleetIdParam?: string,
    issuedByEmployeeId?: string,
  ): Promise<void> {
    if (userRole === EmployeeRole.ADMIN || userRole === EmployeeRole.MANAGER) {
      // Admin and manager can see all tickets
      return;
    }

    if (userRole === EmployeeRole.RETAILER) {
      // If issued_by_employee_id is provided, no additional fleet filtering needed
      // as the query will already be filtered by that specific employee
      if (issuedByEmployeeId) {
        return;
      }

      // If no issued_by_employee_id is provided, retailers can only see tickets
      // from fleets they're assigned to
      const assignedFleetIds =
        await this.employeeFleetService.getEmployeeFleetIds(userId);

      if (assignedFleetIds.length === 0) {
        // If no fleet assignments, return no results
        queryBuilder.where('1 = 0');
        return;
      }

      // Filter by assigned fleets
      queryBuilder.andWhere('fleet.id IN (:...assignedFleetIds)', {
        assignedFleetIds,
      });

      // If fleet_id is provided in query, validate it's in assigned fleets
      if (fleetIdParam && !assignedFleetIds.includes(fleetIdParam)) {
        throw new ForbiddenException('Access denied to this fleet');
      }
    } else {
      // Other roles have no access
      queryBuilder.where('1 = 0');
    }
  }

  /**
   * Apply filters based on query parameters
   */
  private applyFilters(
    queryBuilder: SelectQueryBuilder<FleetTicket>,
    queryDto: GetTicketsQueryDto,
  ): void {
    const {
      bus_schedule_id,
      departure_date,
      status,
      sale_channel,
      created_at_start,
      created_at_end,
      ticket_number,
      customer_name,
      customer_phone,
      customer_email,
      search,
      fleet_id,
      issued_by_employee_id,
    } = queryDto;

    if (bus_schedule_id) {
      queryBuilder.andWhere('ticket.bus_schedule_id = :bus_schedule_id', {
        bus_schedule_id,
      });
    }

    if (departure_date) {
      queryBuilder.andWhere('ticket.departure_date = :departure_date', {
        departure_date,
      });
    }

    if (status) {
      queryBuilder.andWhere('ticket.status = :status', { status });
    }

    if (sale_channel) {
      queryBuilder.andWhere('ticket.sale_channel = :sale_channel', {
        sale_channel,
      });
    }

    if (created_at_start) {
      queryBuilder.andWhere('ticket.created_at >= :created_at_start', {
        created_at_start: new Date(created_at_start),
      });
    }

    if (created_at_end) {
      queryBuilder.andWhere('ticket.created_at <= :created_at_end', {
        created_at_end: new Date(created_at_end + 'T23:59:59.999Z'),
      });
    }

    if (fleet_id) {
      queryBuilder.andWhere('fleet.id = :fleet_id', { fleet_id });
    }

    if (issued_by_employee_id) {
      queryBuilder.andWhere(
        'ticket.issued_by_employee_id = :issued_by_employee_id',
        {
          issued_by_employee_id,
        },
      );
    }

    // Specific field searches
    if (ticket_number) {
      queryBuilder.andWhere('ticket.ticket_number ILIKE :ticket_number', {
        ticket_number: `%${ticket_number}%`,
      });
    }

    if (customer_name) {
      queryBuilder.andWhere('ticket.customer_name ILIKE :customer_name', {
        customer_name: `%${customer_name}%`,
      });
    }

    if (customer_phone) {
      queryBuilder.andWhere('ticket.customer_phone ILIKE :customer_phone', {
        customer_phone: `%${customer_phone}%`,
      });
    }

    if (customer_email) {
      queryBuilder.andWhere('ticket.customer_email ILIKE :customer_email', {
        customer_email: `%${customer_email}%`,
      });
    }

    // General search across multiple fields
    if (search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('ticket.ticket_number ILIKE :search', {
            search: `%${search}%`,
          })
            .orWhere('ticket.customer_name ILIKE :search', {
              search: `%${search}%`,
            })
            .orWhere('ticket.customer_phone ILIKE :search', {
              search: `%${search}%`,
            })
            .orWhere('ticket.customer_email ILIKE :search', {
              search: `%${search}%`,
            });
        }),
      );
    }
  }

  /**
   * Apply sorting to the query
   */
  private applySorting(
    queryBuilder: SelectQueryBuilder<FleetTicket>,
    sortBy: string,
    sortOrder: 'ASC' | 'DESC',
  ): void {
    // Map sort fields to actual database columns
    const sortFieldMap: { [key: string]: string } = {
      created_at: 'ticket.created_at',
      updated_at: 'ticket.updated_at',
      departure_date: 'ticket.departure_date',
      departure_time: 'ticket.departure_time',
      price: 'ticket.price',
      status: 'ticket.status',
      customer_name: 'ticket.customer_name',
      ticket_number: 'ticket.ticket_number',
    };

    const sortField = sortFieldMap[sortBy] || sortFieldMap['created_at'];
    queryBuilder.orderBy(sortField, sortOrder);
  }

  /**
   * Create reserved tickets for a booking order
   */
  async createReservedTickets(
    createReservedTicketsDto: CreateReservedTicketsDto,
  ): Promise<CreateReservedTicketsResponse> {
    // Validate availability
    await this.validateAvailability(createReservedTicketsDto.tickets);

    // Create tickets with RESERVED status
    const tickets = await this.createTicketsWithStatus(
      createReservedTicketsDto,
      TicketStatus.RESERVED,
    );

    const reservationExpiresAt = this.calculateReservationExpiration(
      createReservedTicketsDto.reservation_duration_minutes,
    );

    const totalAmount = tickets.reduce((sum, ticket) => sum + ticket.price, 0);

    return {
      success: true,
      tickets: tickets.map(this.mapToReservedTicketResponse),
      reservation_expires_at: reservationExpiresAt,
      total_amount: totalAmount,
      ticket_count: tickets.length,
    };
  }

  /**
   * Activate reserved tickets after payment confirmation
   */
  async activateReservedTickets(
    reservationReference: string,
  ): Promise<ActivateTicketsResponse> {
    const tickets = await this.ticketRepository.find({
      where: {
        reservation_reference: reservationReference,
        status: TicketStatus.RESERVED,
      },
    });

    if (tickets.length === 0) {
      throw new NotFoundException('No reserved tickets found');
    }

    // Check if reservation is still valid
    const now = new Date();
    const expiredTickets = tickets.filter(
      (t) => t.reserved_until && t.reserved_until < now,
    );

    if (expiredTickets.length > 0) {
      throw new BadRequestException('Reservation has expired');
    }

    // Update status to ACTIVE
    await this.ticketRepository.update(
      { reservation_reference: reservationReference },
      {
        status: TicketStatus.ACTIVE,
        reserved_until: null,
      },
    );

    return {
      success: true,
      activated_tickets: tickets.length,
      reservation_reference: reservationReference,
    };
  }

  /**
   * Cancel reserved tickets (e.g., payment failed/expired)
   */
  async cancelReservation(
    reservationReference: string,
  ): Promise<{ success: boolean }> {
    const tickets = await this.ticketRepository.find({
      where: {
        reservation_reference: reservationReference,
        status: TicketStatus.RESERVED,
      },
    });

    if (tickets.length > 0) {
      await this.ticketRepository.update(
        { reservation_reference: reservationReference },
        { status: TicketStatus.CANCELLED },
      );
    }

    return { success: true };
  }

  /**
   * Validate ticket availability before reservation
   */
  private async validateAvailability(tickets: any[]): Promise<void> {
    // This would integrate with the bus schedule service
    // For now, we'll implement basic validation
    for (const ticketRequest of tickets) {
      const schedule = await this.busScheduleRepository.findOne({
        where: { id: ticketRequest.bus_schedule_id },
        relations: ['bus'],
      });

      if (!schedule) {
        throw new NotFoundException(
          `Bus schedule with ID "${ticketRequest.bus_schedule_id}" not found`,
        );
      }

      const dropoff = await this.busDropOffRepository.findOne({
        where: {
          id: ticketRequest.dropoff_id,
          bus_schedule_id: ticketRequest.bus_schedule_id,
        },
      });

      if (!dropoff) {
        throw new NotFoundException(
          `Dropoff with ID "${ticketRequest.dropoff_id}" not found`,
        );
      }
    }
  }

  /**
   * Create tickets with specified status
   */
  private async createTicketsWithStatus(
    createReservedTicketsDto: CreateReservedTicketsDto,
    status: TicketStatus,
  ): Promise<FleetTicket[]> {
    const tickets: FleetTicket[] = [];
    const reservationExpiresAt = this.calculateReservationExpiration(
      createReservedTicketsDto.reservation_duration_minutes,
    );

    for (const ticketRequest of createReservedTicketsDto.tickets) {
      const schedule = await this.busScheduleRepository.findOne({
        where: { id: ticketRequest.bus_schedule_id },
      });

      const dropoff = await this.busDropOffRepository.findOne({
        where: { id: ticketRequest.dropoff_id },
      });

      for (let i = 0; i < ticketRequest.quantity; i++) {
        const ticket = this.ticketRepository.create({
          ticket_number: this.generateTicketNumber(),
          bus_schedule_id: ticketRequest.bus_schedule_id,
          dropoff_id: ticketRequest.dropoff_id,
          departure_date: new Date(ticketRequest.departure_date),
          departure_time: schedule?.departure_time || '00:00:00',
          price: dropoff?.ticket_price || 0,
          customer_name: createReservedTicketsDto.customer.name,
          customer_phone: createReservedTicketsDto.customer.phone,
          customer_email: createReservedTicketsDto.customer.email,
          status,
          reservation_reference: createReservedTicketsDto.reservation_reference,
          reserved_until:
            status === TicketStatus.RESERVED ? reservationExpiresAt : null,
        });

        const savedTicket = await this.ticketRepository.save(ticket);
        tickets.push(savedTicket);
      }
    }

    return tickets;
  }

  /**
   * Calculate reservation expiration time
   */
  private calculateReservationExpiration(durationMinutes?: number): Date {
    const duration = durationMinutes || 2; // Default 2 minutes
    return new Date(Date.now() + duration * 60 * 1000);
  }

  /**
   * Generate unique ticket number
   */
  private generateTicketNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8);
    return `TKT-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Map FleetTicket to ReservedTicketResponseDto
   */
  private mapToReservedTicketResponse(
    ticket: FleetTicket,
  ): ReservedTicketResponseDto {
    return {
      id: ticket.id,
      ticket_number: ticket.ticket_number,
      bus_schedule_id: ticket.bus_schedule_id,
      dropoff_id: ticket.dropoff_id,
      departure_date: ticket.departure_date,
      price: ticket.price,
      reservation_reference: ticket.reservation_reference!,
      reserved_until: ticket.reserved_until!,
    };
  }
}
