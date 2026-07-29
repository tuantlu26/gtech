import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBusDropOffDto } from './dto/create-bus-dropoff.dto';
import { UpdateBusDropOffDto } from './dto/update-bus-dropoff.dto';
import { BusDropOff } from './entities/bus-dropoff.entity';
import { BusSchedule } from '../bus-schedule/entities/bus-schedule.entity';
import { Bus } from '../bus/entities/bus.entity';

@Injectable()
export class BusDropOffService {
  constructor(
    @InjectRepository(BusDropOff)
    private busDropOffRepository: Repository<BusDropOff>,
    @InjectRepository(BusSchedule)
    private busScheduleRepository: Repository<BusSchedule>,
    @InjectRepository(Bus)
    private busRepository: Repository<Bus>,
  ) {}

  async create(
    busId: string,
    scheduleId: string,
    createBusDropOffDto: CreateBusDropOffDto,
  ): Promise<BusDropOff> {
    // Verify bus exists
    const bus = await this.busRepository.findOne({ where: { id: busId } });
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${busId} not found`);
    }

    // Verify schedule exists and belongs to the bus
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });

    if (!schedule) {
      throw new NotFoundException(
        `Schedule with ID ${scheduleId} not found for bus ${busId}`,
      );
    }

    // Check if dropoff with same arrival_place_id already exists for this schedule
    const existingDropoff = await this.busDropOffRepository.findOne({
      where: {
        bus_schedule_id: scheduleId,
        arrival_place_id: createBusDropOffDto.arrival_place_id,
        is_active: true,
      },
    });

    if (existingDropoff) {
      throw new BadRequestException(
        `A dropoff with arrival place ID ${createBusDropOffDto.arrival_place_id} already exists for this bus schedule`,
      );
    }

    const busDropOff = this.busDropOffRepository.create({
      ...createBusDropOffDto,
      bus_schedule_id: scheduleId,
    });

    const savedDropOff = await this.busDropOffRepository.save(busDropOff);

    // Fetch the complete entity with relations
    const completeDropOff = await this.busDropOffRepository.findOne({
      where: { id: savedDropOff.id },
      relations: ['arrival_place'],
    });

    if (!completeDropOff) {
      throw new NotFoundException('Created dropoff not found');
    }

    // Calculate and add arrival time
    if (completeDropOff.duration_minutes && schedule.departure_time) {
      const arrivalInfo = completeDropOff.calculateArrivalTime(
        schedule.departure_time,
      );
      completeDropOff.arrival_time = arrivalInfo.arrival_time;
      completeDropOff.arrival_date = arrivalInfo.arrival_date;
    }

    return completeDropOff;
  }

  async findAllByScheduleId(
    busId: string,
    scheduleId: string,
  ): Promise<BusDropOff[]> {
    // Verify bus exists
    const bus = await this.busRepository.findOne({ where: { id: busId } });
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${busId} not found`);
    }

    // Verify schedule exists and belongs to the bus
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });
    if (!schedule) {
      throw new NotFoundException(
        `Schedule with ID ${scheduleId} not found for bus ${busId}`,
      );
    }

    const dropoffs = await this.busDropOffRepository.find({
      where: { bus_schedule_id: scheduleId, is_active: true },
      relations: ['arrival_place'],
      order: { dropoff_order: 'ASC' },
    });

    // Calculate arrival time for each dropoff
    return dropoffs.map((dropoff) => {
      if (dropoff.duration_minutes && schedule.departure_time) {
        const arrivalInfo = dropoff.calculateArrivalTime(
          schedule.departure_time,
        );
        dropoff.arrival_time = arrivalInfo.arrival_time;
        dropoff.arrival_date = arrivalInfo.arrival_date;
      }
      return dropoff;
    });
  }

  async findOneByScheduleId(
    busId: string,
    scheduleId: string,
    dropoffId: string,
  ): Promise<BusDropOff> {
    // Verify bus exists
    const bus = await this.busRepository.findOne({ where: { id: busId } });
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${busId} not found`);
    }

    // Verify schedule exists and belongs to the bus
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });
    if (!schedule) {
      throw new NotFoundException(
        `Schedule with ID ${scheduleId} not found for bus ${busId}`,
      );
    }

    const busDropOff = await this.busDropOffRepository.findOne({
      where: { id: dropoffId, bus_schedule_id: scheduleId, is_active: true },
      relations: ['arrival_place'],
    });

    if (!busDropOff) {
      throw new NotFoundException(
        `Dropoff with ID ${dropoffId} not found for schedule ${scheduleId}`,
      );
    }

    // Calculate and add arrival time
    if (busDropOff.duration_minutes && schedule.departure_time) {
      const arrivalInfo = busDropOff.calculateArrivalTime(
        schedule.departure_time,
      );
      busDropOff.arrival_time = arrivalInfo.arrival_time;
      busDropOff.arrival_date = arrivalInfo.arrival_date;
    }

    return busDropOff;
  }

  async updateByScheduleId(
    busId: string,
    scheduleId: string,
    dropoffId: string,
    updateBusDropOffDto: UpdateBusDropOffDto,
  ): Promise<BusDropOff> {
    // Verify the dropoff exists and belongs to the schedule
    await this.findOneByScheduleId(busId, scheduleId, dropoffId);

    // If arrival_place_id is being updated, check for duplicates
    if (updateBusDropOffDto.arrival_place_id !== undefined) {
      const existingDropoff = await this.busDropOffRepository.findOne({
        where: {
          bus_schedule_id: scheduleId,
          arrival_place_id: updateBusDropOffDto.arrival_place_id,
          is_active: true,
        },
      });

      // If an existing dropoff is found and it's not the current one being updated
      if (existingDropoff && existingDropoff.id !== dropoffId) {
        throw new BadRequestException(
          `A dropoff with arrival place ID ${updateBusDropOffDto.arrival_place_id} already exists for this bus schedule`,
        );
      }
    }

    console.log('=== DEBUG UPDATE ===');
    console.log('Update DTO:', JSON.stringify(updateBusDropOffDto, null, 2));

    try {
      // Use repository.update() for direct database update
      const updateResult = await this.busDropOffRepository.update(
        dropoffId,
        updateBusDropOffDto,
      );

      console.log('Update result:', updateResult);

      if (updateResult.affected === 0) {
        throw new NotFoundException('No rows were updated');
      }
    } catch (error) {
      console.error('Update error:', error);
      throw error;
    }

    // Reload the entity with relations to get the updated arrival_place
    const updatedDropOff = await this.busDropOffRepository.findOne({
      where: { id: dropoffId },
      relations: ['arrival_place'],
    });

    if (!updatedDropOff) {
      throw new NotFoundException('Updated dropoff not found');
    }

    console.log(
      'After reload arrival_place_id:',
      updatedDropOff.arrival_place_id,
    );
    console.log(
      'After reload arrival_place:',
      updatedDropOff.arrival_place?.name,
    );
    console.log('=== END DEBUG ===');

    // Recalculate arrival time after update
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });

    if (updatedDropOff.duration_minutes && schedule?.departure_time) {
      const arrivalInfo = updatedDropOff.calculateArrivalTime(
        schedule.departure_time,
      );
      updatedDropOff.arrival_time = arrivalInfo.arrival_time;
      updatedDropOff.arrival_date = arrivalInfo.arrival_date;
    }

    return updatedDropOff;
  }

  async removeByScheduleId(
    busId: string,
    scheduleId: string,
    dropoffId: string,
  ): Promise<BusDropOff> {
    const busDropOff = await this.findOneByScheduleId(
      busId,
      scheduleId,
      dropoffId,
    );

    // Soft delete by setting is_active to false
    busDropOff.is_active = false;
    return this.busDropOffRepository.save(busDropOff);
  }

  /**
   * Find all dropoffs for a schedule with calculated arrival times for a specific departure date
   * @param busId - Bus ID
   * @param scheduleId - Schedule ID
   * @param departureDate - Departure date in YYYY-MM-DD format
   * @returns Array of dropoffs with calculated arrival times
   */
  async findAllByScheduleIdWithArrivalTimes(
    busId: string,
    scheduleId: string,
    departureDate?: string,
  ): Promise<BusDropOff[]> {
    const dropoffs = await this.findAllByScheduleId(busId, scheduleId);

    // If no specific departure date provided, return with basic arrival times
    if (!departureDate) {
      return dropoffs;
    }

    // Get schedule to access departure time
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });

    if (!schedule) {
      return dropoffs;
    }

    // Calculate arrival times with specific departure date
    return dropoffs.map((dropoff) => {
      if (dropoff.duration_minutes && schedule.departure_time) {
        const arrivalInfo = dropoff.calculateArrivalTime(
          schedule.departure_time,
          departureDate,
        );
        dropoff.arrival_time = arrivalInfo.arrival_time;
        dropoff.arrival_date = arrivalInfo.arrival_date;
      }
      return dropoff;
    });
  }

  /**
   * Calculate arrival datetime for a specific dropoff and departure date
   * @param busId - Bus ID
   * @param scheduleId - Schedule ID
   * @param dropoffId - Dropoff ID
   * @param departureDate - Departure date in YYYY-MM-DD format
   * @returns Object with departure and arrival datetime information
   */
  async calculateArrivalDateTime(
    busId: string,
    scheduleId: string,
    dropoffId: string,
    departureDate: string,
  ): Promise<{
    departure_date: string;
    departure_time: string;
    departure_datetime: string;
    arrival_date: string;
    arrival_time: string;
    arrival_datetime: string;
    duration_minutes: number;
    dropoff: BusDropOff;
  }> {
    const dropoff = await this.findOneByScheduleId(
      busId,
      scheduleId,
      dropoffId,
    );
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });

    if (!schedule || !dropoff.duration_minutes) {
      throw new NotFoundException('Schedule or dropoff duration not found');
    }

    const departureDateTime = new Date(
      `${departureDate}T${schedule.departure_time}`,
    );
    const arrivalDateTime = new Date(
      departureDateTime.getTime() + dropoff.duration_minutes * 60000,
    );

    return {
      departure_date: departureDate,
      departure_time: schedule.departure_time,
      departure_datetime: departureDateTime.toISOString(),
      arrival_date: arrivalDateTime.toISOString().split('T')[0],
      arrival_time: arrivalDateTime.toTimeString().slice(0, 8),
      arrival_datetime: arrivalDateTime.toISOString(),
      duration_minutes: dropoff.duration_minutes,
      dropoff,
    };
  }

  /**
   * Reorder dropoffs for a specific bus schedule
   */
  async reorderDropoffs(
    busId: string,
    scheduleId: string,
    dropoffIds: string[],
  ): Promise<BusDropOff[]> {
    // Verify bus exists
    const bus = await this.busRepository.findOne({ where: { id: busId } });
    if (!bus) {
      throw new NotFoundException(`Bus with ID ${busId} not found`);
    }

    // Verify schedule exists and belongs to the bus
    const schedule = await this.busScheduleRepository.findOne({
      where: { id: scheduleId, bus_id: busId },
    });
    if (!schedule) {
      throw new NotFoundException(
        `Schedule with ID ${scheduleId} not found for bus ${busId}`,
      );
    }

    // Get existing dropoffs for the schedule
    const existingDropoffs = await this.busDropOffRepository.find({
      where: { bus_schedule_id: scheduleId, is_active: true },
      relations: ['arrival_place'],
    });

    if (existingDropoffs.length === 0) {
      throw new NotFoundException('No dropoffs found for this schedule');
    }

    // Validate that all provided dropoffIds exist
    const existingDropoffIds = existingDropoffs.map((dropoff) => dropoff.id);
    const invalidIds = dropoffIds.filter(
      (id) => !existingDropoffIds.includes(id),
    );

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid dropoff IDs: ${invalidIds.join(', ')}`,
      );
    }

    // Update dropoff_order based on the provided order
    const updatePromises = dropoffIds.map((dropoffId, index) => {
      return this.busDropOffRepository.update(dropoffId, {
        dropoff_order: index + 1,
      });
    });

    await Promise.all(updatePromises);

    // Return the reordered dropoffs with calculated arrival times
    const reorderedDropoffs = await this.busDropOffRepository.find({
      where: { bus_schedule_id: scheduleId, is_active: true },
      relations: ['arrival_place'],
      order: { dropoff_order: 'ASC' },
    });

    // Calculate arrival time for each dropoff
    return reorderedDropoffs.map((dropoff) => {
      if (dropoff.duration_minutes && schedule.departure_time) {
        const arrivalInfo = dropoff.calculateArrivalTime(
          schedule.departure_time,
        );
        dropoff.arrival_time = arrivalInfo.arrival_time;
        dropoff.arrival_date = arrivalInfo.arrival_date;
      }
      return dropoff;
    });
  }

  async findOne(id: string) {
    return await this.busDropOffRepository.findOneOrFail({
      where: {
        id,
      },
    });
  }
}
