import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import { Fleet } from '../fleet/entities/fleet.entity';
import { CreateBusScheduleDto } from './dto/create-bus-schedule.dto';
import { CreateBulkBusScheduleDto } from './dto/create-bulk-bus-schedule.dto';
import { UpdateBusScheduleDto } from './dto/update-bus-schedule.dto';
import { BusSchedule, ScheduleStatus } from './entities/bus-schedule.entity';
import { Bus } from '../bus/entities/bus.entity';
import {
  FleetTicket,
  TicketStatus,
} from '../ticket/entities/fleet-ticket.entity';
import {
  SearchBusScheduleDto,
  SortOrder,
  BusScheduleWithAvailability,
} from './dto/search-bus-schedule.dto';
import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';
import * as timezone from 'dayjs/plugin/timezone';

// Configure dayjs plugins
dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class BusScheduleService {
  private readonly logger = new Logger(BusScheduleService.name);

  constructor(
    @InjectRepository(BusSchedule)
    private busScheduleRepository: Repository<BusSchedule>,
    @InjectRepository(Bus)
    private busRepository: Repository<Bus>,
    @InjectRepository(FleetTicket)
    private fleetTicketRepository: Repository<FleetTicket>,
    @InjectRepository(Fleet)
    private fleetRepository: Repository<Fleet>,
    private readonly employeeFleetService: EmployeeFleetService,
  ) {}

  async create(
    createBusScheduleDto: CreateBusScheduleDto,
  ): Promise<BusSchedule> {
    const bus = await this.busRepository.findOne({
      where: { id: createBusScheduleDto.bus_id },
    });
    if (!bus) {
      throw new NotFoundException(
        `Bus with ID ${createBusScheduleDto.bus_id} not found`,
      );
    }

    const busSchedule = this.busScheduleRepository.create({
      ...createBusScheduleDto,
    });
    return this.busScheduleRepository.save(busSchedule);
  }

  async createBulk(
    createBulkBusScheduleDto: CreateBulkBusScheduleDto,
  ): Promise<BusSchedule[]> {
    const bus = await this.busRepository.findOne({
      where: { id: createBulkBusScheduleDto.bus_id },
    });
    if (!bus) {
      throw new NotFoundException(
        `Bus with ID ${createBulkBusScheduleDto.bus_id} not found`,
      );
    }

    const { days_of_week, ...baseScheduleData } = createBulkBusScheduleDto;
    const schedules: BusSchedule[] = [];

    for (const dayOfWeek of days_of_week) {
      const schedule = this.busScheduleRepository.create({
        ...baseScheduleData,
        days_of_week: [dayOfWeek],
      });
      schedules.push(schedule);
    }

    return this.busScheduleRepository.save(schedules);
  }

  async findAll(includeInactive: boolean = true): Promise<BusSchedule[]> {
    const whereCondition: any = {};
    if (!includeInactive) {
      whereCondition.is_active = true;
    }

    return this.busScheduleRepository.find({
      where: whereCondition,
      relations: [
        'bus',
        'bus.fleet',
        'dropoffs',
        'dropoffs.arrival_place',
        'departure_place',
      ],
    });
  }

  async findAllByBusId(
    busId: string,
    includeInactive: boolean = true,
  ): Promise<BusSchedule[]> {
    const bus = await this.busRepository.findOne({ where: { id: busId } });
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${busId} not found`);
    }

    const whereCondition: any = { bus_id: busId };
    if (!includeInactive) {
      whereCondition.is_active = true;
    }

    return this.busScheduleRepository.find({
      where: whereCondition,
      relations: [
        'bus',
        'bus.fleet',
        'dropoffs',
        'dropoffs.arrival_place',
        'departure_place',
      ],
      order: {
        created_at: 'DESC',
      },
    });
  }

  async findOne(
    id: string,
    includeInactive: boolean = true,
  ): Promise<BusSchedule> {
    const whereCondition: any = { id };
    if (!includeInactive) {
      whereCondition.is_active = true;
    }

    const busSchedule = await this.busScheduleRepository.findOne({
      where: whereCondition,
      relations: [
        'bus',
        'bus.fleet',
        'dropoffs',
        'dropoffs.arrival_place',
        'departure_place',
      ],
    });

    if (!busSchedule) {
      throw new NotFoundException(`Bus schedule with ID ${id} not found`);
    }

    return busSchedule;
  }

  async findOneIncludeInactive(id: string): Promise<BusSchedule> {
    return this.findOne(id, true);
  }

  async update(
    id: string,
    updateBusScheduleDto: UpdateBusScheduleDto,
  ): Promise<BusSchedule> {
    const busSchedule = await this.findOne(id);

    // If bus_id is being updated, validate the new bus exists
    if (
      updateBusScheduleDto.bus_id &&
      updateBusScheduleDto.bus_id !== busSchedule.bus_id
    ) {
      const bus = await this.busRepository.findOne({
        where: { id: updateBusScheduleDto.bus_id },
      });
      if (!bus) {
        throw new NotFoundException(
          `Bus with ID ${updateBusScheduleDto.bus_id} not found`,
        );
      }
    }

    Object.assign(busSchedule, updateBusScheduleDto);
    return this.busScheduleRepository.save(busSchedule);
  }

  async remove(id: string): Promise<void> {
    // Verify schedule exists before deactivating
    await this.findOneIncludeInactive(id);

    // Soft delete: set is_active to false instead of removing the record
    await this.busScheduleRepository.update(id, { is_active: false });
  }

  async activate(id: string): Promise<BusSchedule> {
    const schedule = await this.findOneIncludeInactive(id);
    schedule.is_active = true;
    return this.busScheduleRepository.save(schedule);
  }

  async deactivate(id: string): Promise<BusSchedule> {
    const schedule = await this.findOneIncludeInactive(id);
    schedule.is_active = false;
    return this.busScheduleRepository.save(schedule);
  }

  /**
   * Search bus schedules by departure and arrival places
   * Includes remaining tickets calculation based on issued tickets
   */
  async searchByPlaceIds(
    searchBusScheduleDto: SearchBusScheduleDto,
  ): Promise<BusScheduleWithAvailability[]> {
    const {
      fromPlaceId,
      toPlaceId,
      departureDate,
      numTickets,
      busTypes,
      sortByDepartureTime,
      sortByPrice,
      departureTimeFrom,
      departureTimeTo,
    } = searchBusScheduleDto;

    this.logger.debug(
      `Searching schedules: from=${fromPlaceId}, to=${toPlaceId}, date=${departureDate}, numTickets=${numTickets}`,
    );

    try {
      // Get current time in Vietnam timezone
      const vietnamNow = dayjs().tz('Asia/Ho_Chi_Minh');
      const searchDate = dayjs(departureDate);
      const isToday = searchDate.isSame(vietnamNow, 'day');
      const searchDayOfWeek = searchDate.day(); // 0-6, where 0 is Sunday

      this.logger.debug(
        `Vietnam time: ${vietnamNow.format('YYYY-MM-DD HH:mm:ss')}, Search date: ${searchDate.format('YYYY-MM-DD')}, Day of week: ${searchDayOfWeek}, Is today: ${isToday}`,
      );

      const queryBuilder = this.busScheduleRepository
        .createQueryBuilder('schedule')
        .leftJoinAndSelect('schedule.bus', 'bus')
        .leftJoinAndSelect('bus.fleet', 'fleet')
        .leftJoinAndSelect('schedule.departure_place', 'departure_place')
        .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
        .leftJoinAndSelect('dropoffs.arrival_place', 'dropoff_arrival_place')
        .where('schedule.departure_place_id = :fromPlaceId', { fromPlaceId })
        .andWhere('schedule.status = :status', {
          status: ScheduleStatus.ACTIVE,
        })
        .andWhere('schedule.is_active = :isActive', { isActive: true })
        .andWhere('fleet.is_active = :fleetIsActive', { fleetIsActive: true })
        .andWhere('dropoff_arrival_place.id = :toPlaceId', { toPlaceId })
        .andWhere('schedule.days_of_week::jsonb @> :searchDayOfWeek', {
          searchDayOfWeek: JSON.stringify([searchDayOfWeek]),
        });

      // Filter by bus types if specified
      if (busTypes && busTypes.length > 0) {
        queryBuilder.andWhere('bus.bus_type IN (:...busTypes)', { busTypes });
      }

      // Filter by departure time range if specified
      if (departureTimeFrom) {
        queryBuilder.andWhere('schedule.departure_time >= :departureTimeFrom', {
          departureTimeFrom,
        });
      }

      if (departureTimeTo) {
        queryBuilder.andWhere('schedule.departure_time <= :departureTimeTo', {
          departureTimeTo,
        });
      }

      // If searching for today, filter out schedules that have already passed
      if (isToday) {
        const currentTimeVietnam = vietnamNow.format('HH:mm:ss');
        queryBuilder.andWhere('schedule.departure_time > :currentTime', {
          currentTime: currentTimeVietnam,
        });

        this.logger.debug(
          `Filtering out schedules before current Vietnam time: ${currentTimeVietnam}`,
        );
      }

      // Apply sorting
      if (sortByDepartureTime) {
        queryBuilder.addOrderBy(
          'schedule.departure_time',
          sortByDepartureTime === SortOrder.ASC ? 'ASC' : 'DESC',
        );
      }

      if (sortByPrice) {
        queryBuilder.addOrderBy(
          'dropoffs.ticket_price',
          sortByPrice === SortOrder.ASC ? 'ASC' : 'DESC',
        );
      }

      // Default sorting by departure time if no sorting specified
      if (!sortByDepartureTime && !sortByPrice) {
        queryBuilder.addOrderBy('schedule.departure_time', 'ASC');
      }

      const schedules = await queryBuilder.getMany();

      this.logger.debug(`Found ${schedules.length} matching schedules`);

      // Calculate remaining tickets for all schedules
      const ticketCountMap = await this.calculateRemainingTicketsForSchedules(
        schedules,
        departureDate,
      );

      // Calculate arrival times and add remaining tickets for each schedule
      const schedulesWithAvailability: BusScheduleWithAvailability[] = schedules
        .map((schedule) => {
          const destinationDropoff = schedule.dropoffs.find(
            (dropoff) => dropoff.arrival_place_id === toPlaceId,
          );

          if (destinationDropoff && destinationDropoff.duration_minutes) {
            const arrivalInfo = destinationDropoff.calculateArrivalTime(
              schedule.departure_time,
              departureDate,
            );
            // Set the calculated arrival time on the schedule
            schedule.arrival_time = arrivalInfo.arrival_time;
          }

          // Get remaining tickets for this schedule
          const remainingTickets = ticketCountMap.get(schedule.id) || 0;

          return {
            ...schedule,
            remainingTickets,
          } as BusScheduleWithAvailability;
        })
        .filter((schedule) => {
          // Filter out schedules that don't have enough remaining tickets
          const destinationDropoff = schedule.dropoffs.find(
            (dropoff) => dropoff.arrival_place_id === toPlaceId,
          );
          return destinationDropoff && schedule.remainingTickets >= numTickets;
        });

      this.logger.debug(
        `Returning ${schedulesWithAvailability.length} schedules with availability`,
      );

      return schedulesWithAvailability;
    } catch (error) {
      this.logger.error(
        `Error searching schedules: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Get schedules by day of week
   */
  async findByDayOfWeek(
    dayOfWeek: number,
    includeInactive: boolean = true,
  ): Promise<BusSchedule[]> {
    const queryBuilder =
      this.busScheduleRepository.createQueryBuilder('schedule');

    if (!includeInactive) {
      queryBuilder.andWhere('schedule.is_active = :isActive', {
        isActive: true,
      });
    }

    // Use PostgreSQL jsonb containment operator to check if the array contains the day
    queryBuilder.andWhere('schedule.days_of_week::jsonb @> :dayOfWeek', {
      dayOfWeek: JSON.stringify([dayOfWeek]),
    });

    queryBuilder.leftJoinAndSelect('schedule.bus', 'bus');
    queryBuilder.leftJoinAndSelect('bus.fleet', 'fleet');
    queryBuilder.leftJoinAndSelect('schedule.dropoffs', 'dropoffs');
    queryBuilder.leftJoinAndSelect('dropoffs.arrival_place', 'arrival_place');
    queryBuilder.leftJoinAndSelect(
      'schedule.departure_place',
      'departure_place',
    );

    return queryBuilder.getMany();
  }

  /**
   * Get active schedules only
   */
  async findActiveSchedules(): Promise<BusSchedule[]> {
    return this.busScheduleRepository.find({
      where: { status: ScheduleStatus.ACTIVE, is_active: true },
      relations: [
        'bus',
        'bus.fleet',
        'dropoffs',
        'dropoffs.arrival_place',
        'departure_place',
      ],
    });
  }

  /**
   * Get schedules for multiple days of the week
   */
  async findByMultipleDays(
    daysOfWeek: number[],
    includeInactive: boolean = true,
  ): Promise<BusSchedule[]> {
    const queryBuilder =
      this.busScheduleRepository.createQueryBuilder('schedule');

    if (!includeInactive) {
      queryBuilder.andWhere('schedule.is_active = :isActive', {
        isActive: true,
      });
    }

    // Find schedules that contain any of the specified days
    const conditions = daysOfWeek
      .map((_, index) => `schedule.days_of_week::jsonb @> :day${index}`)
      .join(' OR ');

    const parameters: any = {};
    daysOfWeek.forEach((day, index) => {
      parameters[`day${index}`] = JSON.stringify([day]);
    });

    queryBuilder.andWhere(`(${conditions})`, parameters);

    queryBuilder.leftJoinAndSelect('schedule.bus', 'bus');
    queryBuilder.leftJoinAndSelect('bus.fleet', 'fleet');
    queryBuilder.leftJoinAndSelect('schedule.dropoffs', 'dropoffs');
    queryBuilder.leftJoinAndSelect('dropoffs.arrival_place', 'arrival_place');
    queryBuilder.leftJoinAndSelect(
      'schedule.departure_place',
      'departure_place',
    );

    return queryBuilder.getMany();
  }

  /**
   * Calculate remaining tickets for a specific bus schedule and departure date
   * @param busScheduleId - The bus schedule ID
   * @param departureDate - The departure date
   * @returns Promise<number> - Number of remaining tickets available
   */
  async calculateRemainingTickets(
    busScheduleId: string,
    departureDate: string,
  ): Promise<number> {
    try {
      // Get the bus capacity through schedule
      const scheduleWithBus = await this.busScheduleRepository.findOne({
        where: { id: busScheduleId },
        relations: ['bus'],
      });

      if (!scheduleWithBus) {
        this.logger.warn(`No schedule found with ID: ${busScheduleId}`);
        return 0;
      }

      const totalSeats = scheduleWithBus.bus.seats;

      // Count all occupied tickets for this schedule and date (regardless of dropoff)
      // This represents the total occupied seats on the bus (ACTIVE and RESERVED)
      const soldTicketsCount = await this.fleetTicketRepository.count({
        where: {
          bus_schedule_id: busScheduleId,
          departure_date: new Date(departureDate),
          status: In([TicketStatus.ACTIVE, TicketStatus.RESERVED]), // Count both active and reserved tickets
        },
      });

      const remainingTickets = Math.max(0, totalSeats - soldTicketsCount);

      this.logger.debug(
        `Remaining tickets for schedule ${busScheduleId} on ${departureDate}: ${remainingTickets} (${totalSeats} total seats - ${soldTicketsCount} occupied seats including reserved)`,
      );

      return remainingTickets;
    } catch (error) {
      this.logger.error(
        `Error calculating remaining tickets for schedule ${busScheduleId}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Calculate remaining tickets for multiple schedules
   */
  private async calculateRemainingTicketsForSchedules(
    schedules: BusSchedule[],
    departureDate: string,
  ): Promise<Map<string, number>> {
    const ticketCountMap = new Map<string, number>();

    // Calculate remaining tickets for each unique schedule
    for (const schedule of schedules) {
      const remainingTickets = await this.calculateRemainingTickets(
        schedule.id,
        departureDate,
      );
      ticketCountMap.set(schedule.id, remainingTickets);
    }

    return ticketCountMap;
  }

  async searchByPlaceIdsForUser(
    searchDto: SearchBusScheduleDto,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<BusScheduleWithAvailability[]> {
    // Get user's allowed fleets
    const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

    if (allowedFleetIds.length === 0) {
      return [];
    }

    // Copy logic from existing searchByPlaceIds method but add fleet filtering
    const {
      fromPlaceId,
      toPlaceId,
      departureDate,
      numTickets,
      busTypes,
      sortByDepartureTime,
      sortByPrice,
      departureTimeFrom,
      departureTimeTo,
    } = searchDto;

    const vietnamNow = dayjs().tz('Asia/Ho_Chi_Minh');
    const searchDate = dayjs(departureDate);
    const isToday = searchDate.isSame(vietnamNow, 'day');
    const searchDayOfWeek = searchDate.day();

    const queryBuilder = this.busScheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.bus', 'bus')
      .leftJoinAndSelect('bus.fleet', 'fleet')
      .leftJoinAndSelect('schedule.departure_place', 'departure_place')
      .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
      .leftJoinAndSelect('dropoffs.arrival_place', 'dropoff_arrival_place')
      .where('schedule.departure_place_id = :fromPlaceId', { fromPlaceId })
      .andWhere('schedule.status = :status', { status: ScheduleStatus.ACTIVE })
      .andWhere('schedule.is_active = :isActive', { isActive: true })
      .andWhere('fleet.is_active = :fleetIsActive', { fleetIsActive: true })
      .andWhere('dropoff_arrival_place.id = :toPlaceId', { toPlaceId })
      .andWhere('schedule.days_of_week::jsonb @> :searchDayOfWeek', {
        searchDayOfWeek: JSON.stringify([searchDayOfWeek]),
      })
      // ADD FLEET FILTERING
      .andWhere('fleet.id IN (:...allowedFleetIds)', { allowedFleetIds });

    // Apply existing filters
    if (busTypes?.length > 0) {
      queryBuilder.andWhere('bus.bus_type IN (:...busTypes)', { busTypes });
    }

    if (departureTimeFrom) {
      queryBuilder.andWhere('schedule.departure_time >= :departureTimeFrom', {
        departureTimeFrom,
      });
    }

    if (departureTimeTo) {
      queryBuilder.andWhere('schedule.departure_time <= :departureTimeTo', {
        departureTimeTo,
      });
    }

    if (isToday) {
      const currentTimeVietnam = vietnamNow.format('HH:mm:ss');
      queryBuilder.andWhere('schedule.departure_time > :currentTime', {
        currentTime: currentTimeVietnam,
      });
    }

    // Apply sorting
    if (sortByDepartureTime) {
      queryBuilder.addOrderBy(
        'schedule.departure_time',
        sortByDepartureTime === SortOrder.ASC ? 'ASC' : 'DESC',
      );
    }

    if (sortByPrice) {
      queryBuilder.addOrderBy(
        'dropoffs.ticket_price',
        sortByPrice === SortOrder.ASC ? 'ASC' : 'DESC',
      );
    }

    if (!sortByDepartureTime && !sortByPrice) {
      queryBuilder.addOrderBy('schedule.departure_time', 'ASC');
    }

    const schedules = await queryBuilder.getMany();

    // Continue with existing logic for calculating remaining tickets
    const ticketCountMap = await this.calculateRemainingTicketsForSchedules(
      schedules,
      departureDate,
    );

    return schedules
      .map((schedule) => {
        const destinationDropoff = schedule.dropoffs.find(
          (dropoff) => dropoff.arrival_place_id === toPlaceId,
        );

        if (destinationDropoff?.duration_minutes) {
          const arrivalInfo = destinationDropoff.calculateArrivalTime(
            schedule.departure_time,
            departureDate,
          );
          schedule.arrival_time = arrivalInfo.arrival_time;
        }

        const remainingTickets = ticketCountMap.get(schedule.id) || 0;

        return {
          ...schedule,
          remainingTickets,
        } as BusScheduleWithAvailability;
      })
      .filter((schedule) => {
        const destinationDropoff = schedule.dropoffs.find(
          (dropoff) => dropoff.arrival_place_id === toPlaceId,
        );
        return destinationDropoff && schedule.remainingTickets >= numTickets;
      });
  }

  private async getUserAllowedFleets(
    userId: string,
    userRole: EmployeeRole,
  ): Promise<string[]> {
    // Official employees can access all fleets
    if (
      [
        EmployeeRole.ADMIN,
        EmployeeRole.MANAGER,
        EmployeeRole.OPERATOR,
      ].includes(userRole)
    ) {
      const allFleets = await this.fleetRepository.find({
        where: { is_active: true },
        select: ['id'],
      });
      return allFleets.map((fleet) => fleet.id);
    }

    // Retailers only access assigned fleets
    if (userRole === EmployeeRole.RETAILER) {
      return this.employeeFleetService.getEmployeeFleetIds(userId);
    }

    return [];
  }
}
