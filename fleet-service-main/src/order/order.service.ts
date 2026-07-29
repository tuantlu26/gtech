import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CalculateOrderPriceDto, CreateOrderDto } from './dto/create-order.dto';
import { CreateExternalOrderDto } from './dto/create-external-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import {
  FleetTicket,
  TicketStatus,
} from '../ticket/entities/fleet-ticket.entity';
import { Repository, DataSource, EntityManager, Brackets } from 'typeorm';
import { BusScheduleService } from '../bus-schedule/bus-schedule.service';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { BusDropOffService } from '../bus-dropoff/bus-dropoff.service';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';
import { SaleChannel } from '../ticket/entities/fleet-ticket.entity';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import { OrderStatisticsQueryDto } from './dto/order-statistics-query.dto';
import {
  OrderStatisticsResponseDto,
  EmployeeOrderStatistics,
  PaymentMethodSummary,
} from './dto/order-statistics-response.dto';
import { PaymentMethod } from './entities/order.entity';

/**
 * Service responsible for managing orders and fleet tickets.
 * It handles the business logic related to creating, retrieving,
 * updating, and deleting orders, along with their associated fleet tickets.
 */
@Injectable()
export class OrderService {
  private static generateTicketNumber(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TKT-';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(FleetTicket)
    private readonly fleetTicketRepository: Repository<FleetTicket>,
    private readonly dataSource: DataSource,
    private readonly busScheduleService: BusScheduleService,
    private readonly busDropOffService: BusDropOffService,
    private readonly employeeFleetService: EmployeeFleetService,
  ) {}

  /**
   * Creates a new order with issuer tracking information.
   *
   * @param createOrderDto - The data transfer object containing order and ticket information.
   * @param userId - The ID of the user creating the order.
   * @param userRole - The role of the user creating the order.
   * @returns A promise that resolves to the created order.
   * @throws NotFoundException if a bus schedule or bus drop-off point is not found.
   */
  public async createOrderWithIssuer(
    createOrderDto: CreateOrderDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<Order> {
    const issuerFleetId = await this.determineIssuerFleet(
      userId,
      userRole,
      createOrderDto,
    );

    const orderWithIssuer = {
      ...createOrderDto,
      issued_by_employee_id: userId,
      issued_by_fleet_id: issuerFleetId,
    };

    return this.createInternal(orderWithIssuer, userId, issuerFleetId);
  }

  /**
   * Internal method to create an order with optional issuer tracking.
   */
  private async createInternal(
    createOrderDto: any,
    userId?: string,
    issuerFleetId?: string,
  ): Promise<Order> {
    const { tickets: ticketDtos, ...orderData } = createOrderDto;
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = queryRunner.manager.create(Order, orderData);

      const { ticketsToSave, calculatedTotalAmount } =
        await this._processTicketDtos(
          ticketDtos,
          queryRunner.manager,
          undefined,
          {
            name: orderData.customer_name,
            phone: orderData.customer_phone,
            email: orderData.customer_email,
          },
          orderData.sale_channel || SaleChannel.ONLINE,
        );

      order.total_amount = calculatedTotalAmount;
      const savedOrder = await queryRunner.manager.save(order);

      if (ticketsToSave.length > 0) {
        for (const ticket of ticketsToSave) {
          ticket.external_order_id = savedOrder.id;
          // Add issuer information to tickets if provided
          if (userId) {
            ticket.issued_by_employee_id = userId;
          }
          if (issuerFleetId) {
            ticket.issued_by_fleet_id = issuerFleetId;
          }
        }
        await queryRunner.manager.save(ticketsToSave);
        savedOrder.tickets = ticketsToSave;
      }

      await queryRunner.commitTransaction();

      // Fetch the complete order with all relations
      const completeOrder = await this.orderRepository.findOne({
        where: { id: savedOrder.id },
        relations: [
          'tickets',
          'tickets.bus_schedule',
          'tickets.bus_schedule.bus',
          'tickets.bus_schedule.bus.fleet',
          'tickets.bus_schedule.departure_place',
          'tickets.dropoff',
          'tickets.dropoff.arrival_place',
        ],
      });

      return completeOrder || savedOrder;
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw err;
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  /**
   * Determines the issuer fleet based on user role and order details.
   */
  private async determineIssuerFleet(
    userId: string,
    userRole: EmployeeRole,
    orderDto: CreateOrderDto,
  ): Promise<string | null> {
    // For retailers, use their assigned fleet (assume single fleet for simplicity)
    if (userRole === EmployeeRole.RETAILER) {
      const fleetIds =
        await this.employeeFleetService.getEmployeeFleetIds(userId);
      return fleetIds.length > 0 ? fleetIds[0] : null;
    }

    // For official employees, extract fleet from order tickets
    // This requires examining the schedule to determine fleet
    if (orderDto.tickets && orderDto.tickets.length > 0) {
      const firstTicket = orderDto.tickets[0];
      if (firstTicket.bus_schedule_id) {
        const schedule = await this.busScheduleService.findOne(
          firstTicket.bus_schedule_id,
        );
        if (schedule && schedule.bus && schedule.bus.fleet) {
          return schedule.bus.fleet.id;
        }
      }
    }

    return null;
  }

  /**
   * Creates a new order along with its associated fleet tickets.
   *
   * @param createOrderDto - The data transfer object containing order and ticket information.
   * @returns A promise that resolves to the created order.
   * @throws NotFoundException if a bus schedule or bus drop-off point is not found.
   */
  public async create(createOrderDto: CreateOrderDto): Promise<Order> {
    return this.createInternal(createOrderDto);
  }

  /**
   * Creates a new order from an external system with system tracking.
   * External orders always create tickets with RESERVED status that must be activated after payment.
   *
   * @param createExternalOrderDto - The data transfer object containing order and system information.
   * @returns A promise that resolves to the created order with complete relations data.
   * @throws NotFoundException if a bus schedule or bus drop-off point is not found.
   */
  public async createFromExternalSystem(
    createExternalOrderDto: CreateExternalOrderDto,
  ): Promise<Order> {
    const {
      system_id,
      system_name,
      reservation_reference,
      reservation_duration_minutes = 2,
      ...orderData
    } = createExternalOrderDto;

    const orderWithSystemInfo = {
      ...orderData,
      issued_by_system: system_id,
      external_system_name: system_name,
    };

    // Generate reservation reference if not provided
    const finalReservationReference =
      reservation_reference || this.generateReservationReference();

    // Calculate reservation expiration
    const reservationExpiresAt = this.calculateReservationExpiration(
      reservation_duration_minutes,
    );

    return this.createInternalWithReservation(
      orderWithSystemInfo,
      finalReservationReference,
      reservationExpiresAt,
    );
  }

  /**
   * Calculate reservation expiration time
   */
  private calculateReservationExpiration(durationMinutes: number): Date {
    return new Date(Date.now() + durationMinutes * 60 * 1000);
  }

  /**
   * Generate a unique reservation reference
   */
  private generateReservationReference(): string {
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substr(2, 5).toUpperCase();
    return `RES-${timestamp}-${randomSuffix}`;
  }

  /**
   * Internal method to create an order with reserved tickets.
   */
  private async createInternalWithReservation(
    createOrderDto: any,
    reservationReference: string,
    reservationExpiresAt: Date,
  ): Promise<Order> {
    const { tickets: ticketDtos, ...orderData } = createOrderDto;
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = queryRunner.manager.create(Order, {
        ...orderData,
        reservation_reference: reservationReference,
        reservation_expires_at: reservationExpiresAt,
      });

      const { ticketsToSave, calculatedTotalAmount } =
        await this._processTicketDtos(
          ticketDtos,
          queryRunner.manager,
          undefined,
          {
            name: orderData.customer_name,
            phone: orderData.customer_phone,
            email: orderData.customer_email,
          },
          orderData.sale_channel || SaleChannel.ONLINE,
          TicketStatus.RESERVED,
          {
            reference: reservationReference,
            expiresAt: reservationExpiresAt,
          },
        );

      order.total_amount = calculatedTotalAmount;
      const savedOrder = await queryRunner.manager.save(order);

      if (ticketsToSave.length > 0) {
        for (const ticket of ticketsToSave) {
          ticket.external_order_id = savedOrder.id;
        }
        await queryRunner.manager.save(ticketsToSave);
        savedOrder.tickets = ticketsToSave;
      }

      await queryRunner.commitTransaction();

      // Fetch the complete order with all relations for external system consumption
      const completeOrder = await this.orderRepository.findOne({
        where: { id: savedOrder.id },
        relations: [
          'tickets',
          'tickets.bus_schedule',
          'tickets.bus_schedule.bus',
          'tickets.bus_schedule.bus.fleet',
          'tickets.bus_schedule.departure_place',
          'tickets.dropoff',
          'tickets.dropoff.arrival_place',
        ],
      });

      return completeOrder || savedOrder;
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw err;
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  /**
   * Activate reserved tickets after payment confirmation
   *
   * @param reservationReference - The reservation reference to activate
   * @returns A promise indicating success
   * @throws NotFoundException if no reserved tickets are found
   * @throws BadRequestException if reservation has expired
   */
  public async activateReservedTickets(
    reservationReference: string,
  ): Promise<{ success: boolean; activatedCount: number }> {
    const tickets = await this.fleetTicketRepository.find({
      where: {
        reservation_reference: reservationReference,
        status: TicketStatus.RESERVED,
      },
    });

    if (tickets.length === 0) {
      throw new NotFoundException(
        `No reserved tickets found for reference: ${reservationReference}`,
      );
    }

    // Check if reservation is still valid
    const now = new Date();
    const expiredTickets = tickets.filter(
      (t) => t.reserved_until && t.reserved_until < now,
    );

    if (expiredTickets.length > 0) {
      throw new BadRequestException(
        `Reservation ${reservationReference} has expired`,
      );
    }

    // Update status to ACTIVE
    await this.fleetTicketRepository.update(
      { reservation_reference: reservationReference },
      {
        status: TicketStatus.ACTIVE,
        reserved_until: null,
      },
    );

    return {
      success: true,
      activatedCount: tickets.length,
    };
  }

  /**
   * Cancel reserved tickets (e.g., payment failed/expired)
   *
   * @param reservationReference - The reservation reference to cancel
   * @returns A promise indicating success
   */
  public async cancelReservedTickets(
    reservationReference: string,
  ): Promise<{ success: boolean; cancelledCount: number }> {
    const tickets = await this.fleetTicketRepository.find({
      where: {
        reservation_reference: reservationReference,
        status: TicketStatus.RESERVED,
      },
    });

    if (tickets.length > 0) {
      await this.fleetTicketRepository.update(
        { reservation_reference: reservationReference },
        { status: TicketStatus.CANCELLED },
      );
    }

    return {
      success: true,
      cancelledCount: tickets.length,
    };
  }

  /**
   * Retrieves all orders along with their associated fleet tickets.
   *
   * @returns A promise that resolves to an array of orders.
   */
  public async findAll(): Promise<Order[]> {
    const orders = await this.orderRepository.find({
      relations: [
        'tickets',
        'tickets.bus_schedule',
        'tickets.bus_schedule.bus',
        'tickets.bus_schedule.bus.fleet',
        'tickets.bus_schedule.departure_place',
        'tickets.dropoff',
        'tickets.dropoff.arrival_place',
      ],
    });

    return orders;
  }

  /**
   * Retrieves a specific order by its ID, along with its associated fleet tickets.
   *
   * @param id - The ID of the order to retrieve.
   * @returns A promise that resolves to the found order.
   * @throws NotFoundException if the order with the given ID is not found.
   */
  public async findOne(id: string): Promise<Order | null> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: [
        'tickets',
        'tickets.bus_schedule',
        'tickets.bus_schedule.bus',
        'tickets.bus_schedule.bus.fleet',
        'tickets.bus_schedule.departure_place',
        'tickets.dropoff',
        'tickets.dropoff.arrival_place',
      ],
    });
    if (!order) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }

    return order;
  }

  /**
   * Updates an existing order and its associated fleet tickets.
   * If ticket data is provided, existing tickets for the order are removed and new ones are created.
   *
   * @param id - The ID of the order to update.
   * @param updateOrderDto - The data transfer object containing the updated order and ticket information.
   * @returns A promise that resolves to the updated order.
   * @throws NotFoundException if the order, bus schedule, or bus drop-off point is not found.
   */
  public async update(
    id: string,
    updateOrderDto: UpdateOrderDto,
  ): Promise<Order> {
    const { tickets: ticketDtos, ...orderData } = updateOrderDto;
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let order = await queryRunner.manager.findOne(Order, {
        where: { id },
        relations: ['tickets'],
      });

      if (!order) {
        throw new NotFoundException(`Order with ID "${id}" not found`);
      }

      queryRunner.manager.merge(Order, order, orderData);

      if (ticketDtos) {
        if (order.tickets && order.tickets.length > 0) {
          await queryRunner.manager.remove(order.tickets);
        }

        const {
          ticketsToSave: newTicketsToDb,
          calculatedTotalAmount: newTotalAmount,
        } = await this._processTicketDtos(
          ticketDtos,
          queryRunner.manager,
          order.id,
          {
            name: order.customer_name,
            phone: order.customer_phone,
            email: order.customer_email,
          },
          orderData.sale_channel || SaleChannel.ONLINE,
        );

        await queryRunner.manager.save(newTicketsToDb);
        order.tickets = newTicketsToDb;
        order.total_amount = newTotalAmount;
      } else if (order.tickets) {
        order.total_amount = order.tickets.reduce(
          (sum, ticket) => sum + Number(ticket.price),
          0,
        );
      }

      order = await queryRunner.manager.save(Order, order);

      await queryRunner.commitTransaction();

      // Fetch the complete order with all relations
      const completeOrder = await this.orderRepository.findOne({
        where: { id: order.id },
        relations: [
          'tickets',
          'tickets.bus_schedule',
          'tickets.bus_schedule.bus',
          'tickets.bus_schedule.bus.fleet',
          'tickets.bus_schedule.departure_place',
          'tickets.dropoff',
          'tickets.dropoff.arrival_place',
        ],
      });

      return completeOrder || order;
    } catch (err) {
      if (queryRunner.isTransactionActive) {
        await queryRunner.rollbackTransaction();
      }
      throw err;
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  async calculateOrderPrice(body: CalculateOrderPriceDto) {
    try {
      const { tickets } = body;
      let totalAmount = 0;
      const dataTickets: Record<string, number> = {};
      for (const ticket of tickets) {
        const { dropoff_id, quantity, id } = ticket;
        const busDropOf = await this.busDropOffService.findOne(dropoff_id);
        const price = busDropOf.ticket_price * quantity;

        totalAmount += price;
        dataTickets[id] = price;
      }

      return {
        totalAmount,
        dataTickets,
      };
    } catch (error) {
      throw error;
    }
  }

  private async _processTicketDtos(
    ticketDtos: CreateOrderDto['tickets'] | UpdateOrderDto['tickets'],
    queryRunnerManager: EntityManager,
    orderIdForTickets?: string,
    customerInfo?: { name: string; phone: string; email?: string },
    saleChannel?: SaleChannel,
    ticketStatus?: TicketStatus,
    reservationInfo?: {
      reference: string;
      expiresAt: Date;
    },
  ): Promise<{ ticketsToSave: FleetTicket[]; calculatedTotalAmount: number }> {
    let calculatedTotalAmount = 0;
    const ticketsToSave: FleetTicket[] = [];

    if (ticketDtos && ticketDtos.length > 0) {
      // STEP 1: Validate ticket availability BEFORE creating any tickets
      for (const ticketDto of ticketDtos) {
        const remainingTickets =
          await this.busScheduleService.calculateRemainingTickets(
            ticketDto.bus_schedule_id,
            ticketDto.departure_date,
          );

        if (remainingTickets < ticketDto.quantity) {
          throw new BadRequestException(
            `Insufficient tickets available for schedule ${ticketDto.bus_schedule_id} on ${ticketDto.departure_date}. ` +
              `Only ${remainingTickets} tickets remaining, but ${ticketDto.quantity} requested.`,
          );
        }
      }

      // STEP 2: If availability validation passes, proceed to create tickets
      for (const ticketDto of ticketDtos) {
        // Use the transaction manager to fetch bus schedule
        const busSchedule: BusSchedule | null =
          await queryRunnerManager.findOne(BusSchedule, {
            where: { id: ticketDto.bus_schedule_id },
            relations: ['bus'],
          });
        if (!busSchedule) {
          throw new NotFoundException(
            `Bus schedule with ID "${ticketDto.bus_schedule_id}" not found`,
          );
        }

        // Use the transaction manager to fetch bus dropoff
        const busDropOff: BusDropOff | null = await queryRunnerManager.findOne(
          BusDropOff,
          {
            where: {
              id: ticketDto.dropoff_id,
              bus_schedule_id: ticketDto.bus_schedule_id,
              is_active: true,
            },
          },
        );
        if (!busDropOff) {
          throw new NotFoundException(
            `Bus drop off with ID "${ticketDto.dropoff_id}" not found`,
          );
        }

        for (let i = 0; i < ticketDto.quantity; i++) {
          const ticketData: any = {
            bus_schedule_id: ticketDto.bus_schedule_id,
            dropoff_id: ticketDto.dropoff_id,
            external_order_id: orderIdForTickets || '',
            ticket_number: OrderService.generateTicketNumber(),
            departure_date: new Date(ticketDto.departure_date),
            departure_time: busSchedule.departure_time,
            price: Number(busDropOff.ticket_price),
            customer_name: customerInfo?.name || '',
            customer_phone: customerInfo?.phone || '',
            customer_email: customerInfo?.email,
            sale_channel: saleChannel || SaleChannel.ONLINE,
            status: ticketStatus || TicketStatus.ACTIVE,
          };

          // Add reservation fields if this is a reserved ticket
          if (reservationInfo && ticketStatus === TicketStatus.RESERVED) {
            ticketData.reservation_reference = reservationInfo.reference;
            ticketData.reserved_until = reservationInfo.expiresAt;
          }

          ticketsToSave.push(
            queryRunnerManager.create(FleetTicket, ticketData),
          );
          calculatedTotalAmount += Number(busDropOff.ticket_price);
        }
      }
    }
    return { ticketsToSave, calculatedTotalAmount };
  }

  /**
   * Removes an order by its ID.
   *
   * @param id - The ID of the order to remove.
   * @returns A promise that resolves when the order is successfully removed.
   * @throws NotFoundException if the order with the given ID is not found.
   */
  public async remove(id: string): Promise<void> {
    const result = await this.orderRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Order with ID "${id}" not found`);
    }
  }

  /**
   * Generates order statistics based on the provided query parameters.
   *
   * @param queryDto - Query parameters including date range and employee filter
   * @param userId - The ID of the user requesting statistics
   * @param userRole - The role of the user requesting statistics
   * @returns A promise that resolves to order statistics
   */
  public async getOrderStatistics(
    queryDto: OrderStatisticsQueryDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<OrderStatisticsResponseDto> {
    const {
      start_date,
      end_date,
      employee_id,
      ticket_issuer_id,
      sale_channel,
      search,
    } = queryDto;

    // Build the base query
    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.tickets', 'ticket')
      .leftJoinAndSelect('order.issued_by_employee', 'employee');

    // Add date filters if provided
    if (start_date) {
      queryBuilder.andWhere('DATE(order.created_at) >= :start_date', {
        start_date,
      });
    }
    if (end_date) {
      queryBuilder.andWhere('DATE(order.created_at) <= :end_date', {
        end_date,
      });
    }

    // Apply role-based filtering for employee_id
    await this.applyRoleBasedEmployeeFilter(
      queryBuilder,
      employee_id,
      userId,
      userRole,
    );

    // Add ticket issuer filter if provided (filters by ticket issuer)
    if (ticket_issuer_id) {
      queryBuilder.andWhere(
        'ticket.issued_by_employee_id = :ticket_issuer_id',
        {
          ticket_issuer_id,
        },
      );
    }

    // Add sales channel filter if provided (filters by ticket sales channel)
    if (sale_channel) {
      queryBuilder.andWhere('ticket.sale_channel = :sale_channel', {
        sale_channel,
      });
    }

    // Add search filter if provided (searches across ticket fields within orders)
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

    const orders = await queryBuilder.getMany();

    // Calculate statistics by employee
    const employeeStats = new Map<string, EmployeeOrderStatistics>();
    const paymentMethodStats = new Map<PaymentMethod, PaymentMethodSummary>();

    let totalTicketsIssued = 0;
    let totalAmount = 0;

    for (const order of orders) {
      const employeeId = order.issued_by_employee_id;
      const employeeName =
        order.issued_by_employee?.fullName || 'Unknown Employee';
      const ticketCount = order.tickets.length;
      const orderAmount = Number(order.total_amount);

      totalTicketsIssued += ticketCount;
      totalAmount += orderAmount;

      // Employee statistics
      if (employeeId && !order.issued_by_system) {
        // Handle orders with specific employee (internal orders)
        if (!employeeStats.has(employeeId)) {
          employeeStats.set(employeeId, {
            employee_id: employeeId,
            employee_name: employeeName,
            total_tickets_issued: 0,
            total_qr_amount: 0,
            total_cash_amount: 0,
            total_amount: 0,
          });
        }

        const empStat = employeeStats.get(employeeId)!;
        empStat.total_tickets_issued += ticketCount;
        empStat.total_amount += orderAmount;

        if (order.payment_method === PaymentMethod.QR_CODE) {
          empStat.total_qr_amount += orderAmount;
        } else if (order.payment_method === PaymentMethod.CASH) {
          empStat.total_cash_amount += orderAmount;
        }
      } else if (order.issued_by_system) {
        // Handle external orders by issued_by_system
        const externalKey = order.issued_by_system;
        const displayName = `External System: ${order.issued_by_system}`;

        if (!employeeStats.has(externalKey)) {
          employeeStats.set(externalKey, {
            employee_id: externalKey,
            employee_name: displayName,
            total_tickets_issued: 0,
            total_qr_amount: 0,
            total_cash_amount: 0,
            total_amount: 0,
          });
        }

        const externalStat = employeeStats.get(externalKey)!;
        externalStat.total_tickets_issued += ticketCount;
        externalStat.total_amount += orderAmount;

        if (order.payment_method === PaymentMethod.QR_CODE) {
          externalStat.total_qr_amount += orderAmount;
        } else if (order.payment_method === PaymentMethod.CASH) {
          externalStat.total_cash_amount += orderAmount;
        }
      }
      // Note: Orders with neither employee_id nor issued_by_system are excluded from employee breakdown

      // Payment method statistics
      const paymentMethod = order.payment_method;
      if (!paymentMethodStats.has(paymentMethod)) {
        paymentMethodStats.set(paymentMethod, {
          payment_method: paymentMethod,
          total_amount: 0,
          order_count: 0,
        });
      }

      const paymentStat = paymentMethodStats.get(paymentMethod)!;
      paymentStat.total_amount += orderAmount;
      paymentStat.order_count += 1;
    }

    // Generate date range string
    let dateRange = 'All time';
    if (start_date && end_date) {
      dateRange = `${start_date} to ${end_date}`;
    } else if (start_date) {
      dateRange = `From ${start_date}`;
    } else if (end_date) {
      dateRange = `Until ${end_date}`;
    }

    return {
      by_employee: Array.from(employeeStats.values()),
      by_payment_method: Array.from(paymentMethodStats.values()),
      total_tickets_issued: totalTicketsIssued,
      total_amount: totalAmount,
      date_range: dateRange,
    };
  }

  /**
   * Apply role-based filtering for employee_id parameter.
   * Admin and manager roles can see all statistics including external orders.
   * Retailers are restricted by employee_id filter or fleet assignments.
   */
  private async applyRoleBasedEmployeeFilter(
    queryBuilder: any,
    employee_id: string | undefined,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<void> {
    // Admin and manager can see all statistics including external orders
    if (userRole === EmployeeRole.ADMIN || userRole === EmployeeRole.MANAGER) {
      // If employee_id is provided, show both that employee's orders AND external orders (null employee_id)
      if (employee_id) {
        queryBuilder.andWhere(
          '(order.issued_by_employee_id = :employee_id OR order.issued_by_employee_id IS NULL)',
          {
            employee_id,
          },
        );
      }
      // If no employee_id provided, they see all orders (no additional filter)
      return;
    }

    // For retailers
    if (userRole === EmployeeRole.RETAILER) {
      if (employee_id) {
        // If employee_id is provided, filter by that specific employee
        queryBuilder.andWhere('order.issued_by_employee_id = :employee_id', {
          employee_id,
        });
      } else {
        // If no employee_id provided, filter by fleet assignments
        const assignedFleetIds = await this.employeeFleetService.getEmployeeFleetIds(userId);

        if (assignedFleetIds.length === 0) {
          // If no fleet assignments, return no results
          queryBuilder.andWhere('1 = 0');
          return;
        }

        // Add joins to access fleet information through tickets
        queryBuilder
          .leftJoinAndSelect('order.tickets', 'order_ticket')
          .leftJoinAndSelect('order_ticket.bus_schedule', 'order_bus_schedule')
          .leftJoinAndSelect('order_bus_schedule.bus', 'order_bus')
          .leftJoinAndSelect('order_bus.fleet', 'order_fleet')
          .andWhere('order_fleet.id IN (:...assignedFleetIds)', {
            assignedFleetIds,
          });
      }
      return;
    }

    // For other roles, they can only see their own orders
    // Apply employee_id filter or default to their own ID
    const filterEmployeeId = employee_id || userId;
    queryBuilder.andWhere('order.issued_by_employee_id = :employee_id', {
      employee_id: filterEmployeeId,
    });
  }
}
