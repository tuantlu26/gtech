import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';
import * as timezone from 'dayjs/plugin/timezone';
import { PlaceDto } from './dto/place.dto';
import { PlaceWithSchedulesDto } from './dto/place-with-schedules.dto';
import { Place } from './entities/place.entity';
import { BusDropOff } from '../bus-dropoff/entities/bus-dropoff.entity';
import {
  BusSchedule,
  ScheduleStatus,
} from '../bus-schedule/entities/bus-schedule.entity';
import { FleetTicket } from '../ticket/entities/fleet-ticket.entity';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';
import { EmployeeFleetService } from '../employees/services/employee-fleet.service';
import { Fleet } from '../fleet/entities/fleet.entity';

// Configure dayjs plugins
dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);

  constructor(
    @InjectRepository(Place)
    private readonly placeRepository: Repository<Place>,
    @InjectRepository(BusDropOff)
    private readonly busDropOffRepository: Repository<BusDropOff>,
    @InjectRepository(BusSchedule)
    private readonly busScheduleRepository: Repository<BusSchedule>,
    @InjectRepository(FleetTicket)
    private readonly fleetTicketRepository: Repository<FleetTicket>,
    @InjectRepository(Fleet)
    private readonly fleetRepository: Repository<Fleet>,
    private readonly employeeFleetService: EmployeeFleetService,
  ) {}

  // async onModuleInit(): Promise<void> {
  //   await this.seedInitialData();
  // }

  private async loadPlacesFromFile(): Promise<PlaceDto[]> {
    try {
      // Try multiple possible file locations
      const possiblePaths = [
        path.join(__dirname, '..', 'data', 'places.json'), // dist/data/places.json
        path.join(process.cwd(), 'src', 'data', 'places.json'), // src/data/places.json
        path.join(process.cwd(), 'dist', 'data', 'places.json'), // dist/data/places.json
      ];

      let filePath: string | null = null;
      for (const possiblePath of possiblePaths) {
        if (fs.existsSync(possiblePath)) {
          filePath = possiblePath;
          break;
        }
      }

      if (!filePath) {
        this.logger.warn(
          `Places data file not found in any of the expected locations: ${possiblePaths.join(', ')}`,
        );
        return [];
      }

      this.logger.log(`Attempting to load places data from: ${filePath}`);
      const fileContent = await fs.promises.readFile(filePath, 'utf-8');
      const placesFromFile = JSON.parse(fileContent) as PlaceDto[];
      this.logger.log(
        `Successfully loaded ${placesFromFile.length} places from file.`,
      );
      return placesFromFile;
    } catch (error) {
      this.logger.error(
        `Failed to load or parse places data from file. Stack: ${error.stack}`,
      );
      return [];
    }
  }

  private async seedInitialData(): Promise<void> {
    const count = await this.placeRepository.count();
    if (count === 0) {
      this.logger.log(
        'No places found in the database. Seeding initial data...',
      );
      const placesToSeed = await this.loadPlacesFromFile();
      if (placesToSeed.length > 0) {
        try {
          // TypeORM's save can take an array of entities
          await this.placeRepository.save(placesToSeed);
          this.logger.log(
            `Successfully seeded ${placesToSeed.length} places into the database.`,
          );
        } catch (error) {
          this.logger.error(
            `Error seeding places into the database. Stack: ${error.stack}`,
          );
        }
      } else {
        this.logger.warn(
          'No places data loaded from file, so database seeding was skipped.',
        );
      }
    } else {
      this.logger.log('Database already contains places data. Skipping seed.');
    }
  }

  async findAll(): Promise<PlaceDto[]> {
    return this.placeRepository.find();
  }

  async search(term: string): Promise<PlaceDto[]> {
    const lowercasedTerm = term.toLowerCase();
    return this.placeRepository.find({
      where: [
        { name: ILike(`%${lowercasedTerm}%`) },
        { tags: ILike(`%${lowercasedTerm}%`) },
      ],
    });
  }

  async findAllWithSchedules(
    departureDate?: string,
  ): Promise<PlaceWithSchedulesDto[]> {
    // Use provided date or default to today
    const targetDate = departureDate || new Date().toISOString().split('T')[0];
    const dayOfWeek = new Date(targetDate).getDay(); // 0 = Sunday, 1 = Monday, etc.

    const schedulesWithPlace = await this.busScheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.departure_place', 'place')
      .leftJoinAndSelect('schedule.bus', 'bus', 'bus.is_active = :busActive', {
        busActive: true,
      })
      .leftJoinAndSelect(
        'bus.fleet',
        'fleet',
        'fleet.is_active = :fleetActive',
        { fleetActive: true },
      )
      .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
      .leftJoinAndSelect('dropoffs.arrival_place', 'arrival_place')
      .where('schedule.is_active = :isActive', { isActive: true })
      .andWhere('schedule.status = :status', { status: ScheduleStatus.ACTIVE })
      .andWhere('bus.id IS NOT NULL')
      .andWhere('fleet.id IS NOT NULL')
      .andWhere(
        '(schedule.days_of_week IS NULL OR schedule.days_of_week::jsonb @> :searchDayOfWeek)',
        { searchDayOfWeek: JSON.stringify([dayOfWeek]) },
      )
      .orderBy('place.name', 'ASC')
      .addOrderBy('schedule.departure_time', 'ASC')
      .getMany();

    // Group schedules by place, then by drop-off location
    const placesMap = new Map<number, any>();

    schedulesWithPlace.forEach((schedule) => {
      const placeId = schedule.departure_place.id;

      if (!placesMap.has(placeId)) {
        placesMap.set(placeId, {
          ...schedule.departure_place,
          schedules: [],
          dropoffMap: new Map(),
        });
      }

      const placeData = placesMap.get(placeId)!;
      placeData.schedules.push(schedule);

      // Group by arrival place ID
      if (schedule.dropoffs && schedule.dropoffs.length > 0) {
        schedule.dropoffs.forEach((dropoff) => {
          // Calculate arrival time for this dropoff
          const arrivalInfo = dropoff.calculateArrivalTime(
            schedule.departure_time,
            targetDate,
          );
          dropoff.arrival_time = arrivalInfo.arrival_time;
          dropoff.arrival_date = arrivalInfo.arrival_date;

          const arrivalPlaceKey = dropoff.arrival_place_id.toString();

          if (!placeData.dropoffMap.has(arrivalPlaceKey)) {
            placeData.dropoffMap.set(arrivalPlaceKey, {
              arrival_place_id: dropoff.arrival_place_id,
              arrival_place: dropoff.arrival_place,
              dropoff_locations: [dropoff],
              schedules: [],
            });
          } else {
            // Add dropoff if not already present
            const existingGroup = placeData.dropoffMap.get(arrivalPlaceKey)!;
            const dropoffExists = existingGroup.dropoff_locations.some(
              (d: any) => d.id === dropoff.id,
            );
            if (!dropoffExists) {
              existingGroup.dropoff_locations.push(dropoff);
            }
          }

          // Add schedule if not already present to avoid duplicates
          const existingGroup = placeData.dropoffMap.get(arrivalPlaceKey)!;
          const scheduleExists = existingGroup.schedules.some(
            (s: any) => s.id === schedule.id,
          );
          if (!scheduleExists) {
            existingGroup.schedules.push(schedule);
          }
        });
      }
    });

    // Calculate remaining tickets for each schedule
    const scheduleIds = Array.from(
      new Set(
        Array.from(placesMap.values()).flatMap((placeData) =>
          placeData.schedules.map((s) => s.id),
        ),
      ),
    );

    const bookedTicketsCount = await this.fleetTicketRepository
      .createQueryBuilder('ticket')
      .select('ticket.bus_schedule_id')
      .addSelect('COUNT(*)', 'booked_count')
      .where('ticket.bus_schedule_id IN (:...scheduleIds)', { scheduleIds })
      .andWhere('ticket.departure_date = :departureDate', {
        departureDate: targetDate,
      })
      .andWhere('ticket.status = :activeStatus', {
        activeStatus: 'active',
      })
      .groupBy('ticket.bus_schedule_id')
      .getRawMany();

    const bookedTicketsMap = new Map<string, number>();

    this.logger.debug(
      `Places API (first method): Raw booked tickets result for date ${targetDate}:`,
      bookedTicketsCount,
    );

    bookedTicketsCount.forEach((item) => {
      bookedTicketsMap.set(
        item.ticket_bus_schedule_id,
        parseInt(item.booked_count),
      );
    });

    // Transform to final structure
    return Array.from(placesMap.values()).map((placeData) => {
      const allSchedules = placeData.schedules;
      const prices = allSchedules
        .map((s) => s.price)
        .filter((p) => p !== null && p !== undefined);
      const departureTimes = allSchedules.map((s) => s.departure_time);

      // Update arrival place groups with remaining tickets
      const updatedArrivalPlaceGroups = Array.from(
        placeData.dropoffMap.values(),
      ).map((group: any) => ({
        ...group,
        schedules: group.schedules.map((schedule: any) => {
          const bookedCount = bookedTicketsMap.get(schedule.id) || 0;
          const totalSeats = schedule.bus?.seats || 0;
          const remainingTickets = Math.max(0, totalSeats - bookedCount);

          return {
            ...schedule,
            remaining_tickets: remainingTickets,
          };
        }),
      }));

      return {
        ...placeData,
        total_vehicles: allSchedules.length,
        earliest_departure: departureTimes.sort()[0] || null,
        starting_price: prices.length > 0 ? Math.min(...prices) : null,
        arrival_place_groups: updatedArrivalPlaceGroups,
        schedules: undefined, // Remove temporary property
        dropoffMap: undefined, // Remove temporary property
      } as PlaceWithSchedulesDto;
    });
  }

  async seedData(): Promise<{ message: string; count: number }> {
    this.logger.log('Manual seedData operation initiated.');

    const currentPlaceCount = await this.placeRepository.count();
    if (currentPlaceCount > 0) {
      this.logger.log(
        `Places table already contains ${currentPlaceCount} records. Seeding aborted.`,
      );
      return {
        message: 'Places table already contains data. Seeding aborted.',
        count: 0,
      };
    }

    this.logger.log('Places table is empty. Proceeding with seeding...');
    const placesToSeed = await this.loadPlacesFromFile();
    let seededCount = 0;

    if (placesToSeed.length === 0) {
      this.logger.warn('No data found in places.json to seed. Aborting.');
      return {
        message: 'No data found in places.json to seed.',
        count: 0,
      };
    }

    try {
      await this.placeRepository.save(placesToSeed);
      seededCount = placesToSeed.length;
      this.logger.log(
        `Successfully seeded ${seededCount} places into the empty table.`,
      );
      return {
        message: 'Places data seeded successfully into empty table.',
        count: seededCount,
      };
    } catch (error) {
      this.logger.error(
        `Error during manual seedData operation. Stack: ${error.stack}`,
      );
      return {
        message: 'Failed to seed places data.',
        count: 0,
      };
    }
  }

  async findAllWithSchedulesForUser(
    departureDate: string | undefined,
    userId: string,
    userRole: EmployeeRole,
  ): Promise<PlaceWithSchedulesDto[]> {
    const allowedFleetIds = await this.getUserAllowedFleets(userId, userRole);

    if (allowedFleetIds.length === 0) {
      return [];
    }

    // Use Vietnam timezone for consistent date handling (same as booking search)
    const vietnamNow = dayjs().tz('Asia/Ho_Chi_Minh');
    const targetDate = departureDate || vietnamNow.format('YYYY-MM-DD');
    const dayOfWeek = new Date(targetDate).getDay();

    this.logger.debug(
      `Places API: Using targetDate=${targetDate}, dayOfWeek=${dayOfWeek}, vietnamNow=${vietnamNow.format('YYYY-MM-DD HH:mm:ss')}`,
    );
    const searchDate = dayjs(targetDate);
    const isToday = searchDate.isSame(vietnamNow, 'day');

    const queryBuilder = this.busScheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.departure_place', 'place')
      .leftJoinAndSelect('schedule.bus', 'bus', 'bus.is_active = :busActive', {
        busActive: true,
      })
      .leftJoinAndSelect(
        'bus.fleet',
        'fleet',
        'fleet.is_active = :fleetActive AND fleet.id IN (:...allowedFleetIds)',
        { fleetActive: true, allowedFleetIds },
      )
      .leftJoinAndSelect('schedule.dropoffs', 'dropoffs')
      .leftJoinAndSelect('dropoffs.arrival_place', 'arrival_place')
      .where('schedule.is_active = :isActive', { isActive: true })
      .andWhere('schedule.status = :status', { status: ScheduleStatus.ACTIVE })
      .andWhere('bus.id IS NOT NULL')
      .andWhere('fleet.id IS NOT NULL')
      .andWhere(
        '(schedule.days_of_week IS NULL OR schedule.days_of_week::jsonb @> :searchDayOfWeek)',
        { searchDayOfWeek: JSON.stringify([dayOfWeek]) },
      );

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

    const schedulesWithPlace = await queryBuilder
      .orderBy('place.name', 'ASC')
      .addOrderBy('schedule.departure_time', 'ASC')
      .getMany();

    // If no schedules found after filtering, return empty array
    if (schedulesWithPlace.length === 0) {
      this.logger.debug('No schedules found after time filtering');
      return [];
    }

    // Continue with existing grouping and processing logic from original method
    const placesMap = new Map<number, any>();

    schedulesWithPlace.forEach((schedule) => {
      const placeId = schedule.departure_place.id;

      if (!placesMap.has(placeId)) {
        placesMap.set(placeId, {
          ...schedule.departure_place,
          schedules: [],
          dropoffMap: new Map(),
        });
      }

      const placeData = placesMap.get(placeId)!;
      placeData.schedules.push(schedule);

      if (schedule.dropoffs && schedule.dropoffs.length > 0) {
        schedule.dropoffs.forEach((dropoff) => {
          const arrivalInfo = dropoff.calculateArrivalTime(
            schedule.departure_time,
            targetDate,
          );
          dropoff.arrival_time = arrivalInfo.arrival_time;
          dropoff.arrival_date = arrivalInfo.arrival_date;

          const arrivalPlaceKey = dropoff.arrival_place_id.toString();

          if (!placeData.dropoffMap.has(arrivalPlaceKey)) {
            placeData.dropoffMap.set(arrivalPlaceKey, {
              arrival_place_id: dropoff.arrival_place_id,
              arrival_place: dropoff.arrival_place,
              dropoff_locations: [dropoff],
              schedules: [],
            });
          } else {
            const existingGroup = placeData.dropoffMap.get(arrivalPlaceKey)!;
            const dropoffExists = existingGroup.dropoff_locations.some(
              (d: any) => d.id === dropoff.id,
            );
            if (!dropoffExists) {
              existingGroup.dropoff_locations.push(dropoff);
            }
          }

          // Add schedule if not already present to avoid duplicates
          const existingGroup = placeData.dropoffMap.get(arrivalPlaceKey)!;
          const scheduleExists = existingGroup.schedules.some(
            (s: any) => s.id === schedule.id,
          );
          if (!scheduleExists) {
            existingGroup.schedules.push(schedule);
          }
        });
      }
    });

    // Continue with rest of processing (same as original method)
    const scheduleIds = Array.from(
      new Set(
        Array.from(placesMap.values()).flatMap((placeData) =>
          placeData.schedules.map((s) => s.id),
        ),
      ),
    );

    const bookedTicketsMap = new Map<string, number>();

    // Only query for booked tickets if there are schedule IDs to query
    if (scheduleIds.length > 0) {
      const bookedTicketsCount = await this.fleetTicketRepository
        .createQueryBuilder('ticket')
        .select('ticket.bus_schedule_id')
        .addSelect('COUNT(*)', 'booked_count')
        .where('ticket.bus_schedule_id IN (:...scheduleIds)', { scheduleIds })
        .andWhere('ticket.departure_date = :departureDate', {
          departureDate: targetDate,
        })
        .andWhere('ticket.status = :activeStatus', {
          activeStatus: 'active',
        })
        .groupBy('ticket.bus_schedule_id')
        .getRawMany();

      bookedTicketsCount.forEach((item) => {
        bookedTicketsMap.set(
          item.ticket_bus_schedule_id,
          parseInt(item.booked_count),
        );
      });

      this.logger.debug(
        `Places API: Raw booked tickets result for date ${targetDate}:`,
        bookedTicketsCount,
      );
      this.logger.debug(
        `Places API: Mapped booked tickets for date ${targetDate}:`,
        bookedTicketsCount.map((item) => ({
          scheduleId: item.ticket_bus_schedule_id,
          bookedCount: item.booked_count,
          rawItem: item,
        })),
      );
    } else {
      this.logger.debug('No schedule IDs found for booked tickets query');
    }

    return Array.from(placesMap.values()).map((placeData) => {
      const allSchedules = placeData.schedules;
      const prices = allSchedules
        .map((s) => s.price)
        .filter((p) => p !== null && p !== undefined);
      const departureTimes = allSchedules.map((s) => s.departure_time);

      const updatedArrivalPlaceGroups = Array.from(
        placeData.dropoffMap.values(),
      ).map((group: any) => ({
        ...group,
        schedules: group.schedules.map((schedule: any) => {
          const bookedCount = bookedTicketsMap.get(schedule.id) || 0;
          const totalSeats = schedule.bus?.seats || 0;
          const remainingTickets = Math.max(0, totalSeats - bookedCount);

          return {
            ...schedule,
            remaining_tickets: remainingTickets,
          };
        }),
      }));

      return {
        ...placeData,
        total_vehicles: allSchedules.length,
        earliest_departure: departureTimes.sort()[0] || null,
        starting_price: prices.length > 0 ? Math.min(...prices) : null,
        arrival_place_groups: updatedArrivalPlaceGroups,
        schedules: undefined,
        dropoffMap: undefined,
      } as PlaceWithSchedulesDto;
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
