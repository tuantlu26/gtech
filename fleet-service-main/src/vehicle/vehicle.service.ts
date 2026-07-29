import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Vehicle, VehicleStatus } from './entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleQueryDto, VehicleQueryResult } from './dto/vehicle-query.dto';
import { IdentityGroup } from '../identity-classification/entities/identity-group.entity';

@Injectable()
export class VehicleService {
  constructor(
    @InjectRepository(Vehicle)
    private vehicleRepository: Repository<Vehicle>,
    @InjectRepository(IdentityGroup)
    private identityGroupRepository: Repository<IdentityGroup>,
  ) {}

  async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    // Check if license plate already exists
    const existingVehicle = await this.vehicleRepository.findOne({
      where: { license_plate: createVehicleDto.license_plate },
    });

    if (existingVehicle) {
      throw new ConflictException(
        `Vehicle with license plate ${createVehicleDto.license_plate} already exists`,
      );
    }

    // Verify identity group exists
    const identityGroup = await this.identityGroupRepository.findOne({
      where: { id: createVehicleDto.identity_group_id, is_active: true },
    });

    if (!identityGroup) {
      throw new NotFoundException(
        `Identity group with ID ${createVehicleDto.identity_group_id} not found or inactive`,
      );
    }

    // Validate dates
    const activityStartDate = new Date(createVehicleDto.activity_start_date);
    const expiryDate = new Date(createVehicleDto.expiry_date);

    if (expiryDate <= activityStartDate) {
      throw new BadRequestException(
        'Expiry date must be after activity start date',
      );
    }

    const vehicle = this.vehicleRepository.create({
      ...createVehicleDto,
      activity_start_date: activityStartDate,
      expiry_date: expiryDate,
      status: createVehicleDto.status || VehicleStatus.ACTIVE,
    });

    const savedVehicle = await this.vehicleRepository.save(vehicle);

    return this.findOne(savedVehicle.id);
  }

  async findAll(queryDto: VehicleQueryDto): Promise<VehicleQueryResult> {
    const {
      search,
      license_plate,
      identity_group_id,
      fleet_id,
      status,
      customer_name,
      customer_phone,
      customer_email,
      activity_start_from,
      activity_start_to,
      expiry_from,
      expiry_to,
      include_inactive,
      page,
      limit,
      sort_by,
      sort_order,
    } = queryDto;

    const queryBuilder = this.vehicleRepository
      .createQueryBuilder('vehicle')
      .leftJoinAndSelect('vehicle.identity_group', 'identity_group');

    // Apply filters
    if (!include_inactive) {
      queryBuilder.andWhere('vehicle.is_active = :is_active', {
        is_active: true,
      });
    }

    if (search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('vehicle.name ILIKE :search', { search: `%${search}%` })
            .orWhere('vehicle.license_plate ILIKE :search', {
              search: `%${search}%`,
            })
            .orWhere('vehicle.customer_name ILIKE :search', {
              search: `%${search}%`,
            });
        }),
      );
    }

    if (license_plate) {
      queryBuilder.andWhere('vehicle.license_plate ILIKE :license_plate', {
        license_plate: `%${license_plate}%`,
      });
    }

    if (identity_group_id) {
      queryBuilder.andWhere('vehicle.identity_group_id = :identity_group_id', {
        identity_group_id,
      });
    }

    if (fleet_id) {
      queryBuilder.andWhere('vehicle.fleet_id = :fleet_id', { fleet_id });
    }

    if (status) {
      queryBuilder.andWhere('vehicle.status = :status', { status });
    }

    if (customer_name) {
      queryBuilder.andWhere('vehicle.customer_name ILIKE :customer_name', {
        customer_name: `%${customer_name}%`,
      });
    }

    if (customer_phone) {
      queryBuilder.andWhere('vehicle.customer_phone ILIKE :customer_phone', {
        customer_phone: `%${customer_phone}%`,
      });
    }

    if (customer_email) {
      queryBuilder.andWhere('vehicle.customer_email ILIKE :customer_email', {
        customer_email: `%${customer_email}%`,
      });
    }

    if (activity_start_from) {
      queryBuilder.andWhere(
        'vehicle.activity_start_date >= :activity_start_from',
        {
          activity_start_from: new Date(activity_start_from),
        },
      );
    }

    if (activity_start_to) {
      queryBuilder.andWhere(
        'vehicle.activity_start_date <= :activity_start_to',
        {
          activity_start_to: new Date(activity_start_to + 'T23:59:59.999Z'),
        },
      );
    }

    if (expiry_from) {
      queryBuilder.andWhere('vehicle.expiry_date >= :expiry_from', {
        expiry_from: new Date(expiry_from),
      });
    }

    if (expiry_to) {
      queryBuilder.andWhere('vehicle.expiry_date <= :expiry_to', {
        expiry_to: new Date(expiry_to + 'T23:59:59.999Z'),
      });
    }

    // Apply sorting
    queryBuilder.orderBy(`vehicle.${sort_by}`, sort_order);

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [vehicles, total] = await queryBuilder.getManyAndCount();
    const total_pages = Math.ceil(total / limit);

    return {
      vehicles,
      total,
      page,
      limit,
      total_pages,
    };
  }

  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: ['identity_group'],
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    return vehicle;
  }

  async findByLicensePlate(licensePlate: string): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findOne({
      where: { license_plate: licensePlate },
      relations: ['identity_group'],
    });

    if (!vehicle) {
      throw new NotFoundException(
        `Vehicle with license plate ${licensePlate} not found`,
      );
    }

    return vehicle;
  }

  async update(
    id: string,
    updateVehicleDto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    // Check license plate uniqueness if being updated
    if (
      updateVehicleDto.license_plate &&
      updateVehicleDto.license_plate !== vehicle.license_plate
    ) {
      const existingVehicle = await this.vehicleRepository.findOne({
        where: { license_plate: updateVehicleDto.license_plate },
      });

      if (existingVehicle) {
        throw new ConflictException(
          `Vehicle with license plate ${updateVehicleDto.license_plate} already exists`,
        );
      }
    }

    // Verify identity group exists if being updated
    if (updateVehicleDto.identity_group_id) {
      const identityGroup = await this.identityGroupRepository.findOne({
        where: { id: updateVehicleDto.identity_group_id, is_active: true },
      });

      if (!identityGroup) {
        throw new NotFoundException(
          `Identity group with ID ${updateVehicleDto.identity_group_id} not found or inactive`,
        );
      }
    }

    // Validate dates if being updated
    const activityStartDate = updateVehicleDto.activity_start_date
      ? new Date(updateVehicleDto.activity_start_date)
      : vehicle.activity_start_date;
    const expiryDate = updateVehicleDto.expiry_date
      ? new Date(updateVehicleDto.expiry_date)
      : vehicle.expiry_date;

    if (expiryDate <= activityStartDate) {
      throw new BadRequestException(
        'Expiry date must be after activity start date',
      );
    }

    // Update the vehicle
    const updateData = {
      ...updateVehicleDto,
      ...(updateVehicleDto.activity_start_date && {
        activity_start_date: activityStartDate,
      }),
      ...(updateVehicleDto.expiry_date && { expiry_date: expiryDate }),
    };

    await this.vehicleRepository.update(id, updateData);

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    // Soft delete - just deactivate the vehicle
    await this.vehicleRepository.update(id, { is_active: false });
  }

  async activate(id: string): Promise<Vehicle> {
    await this.findOne(id);

    await this.vehicleRepository.update(id, {
      is_active: true,
      status: VehicleStatus.ACTIVE,
    });

    return this.findOne(id);
  }

  async deactivate(id: string): Promise<Vehicle> {
    await this.findOne(id);

    await this.vehicleRepository.update(id, {
      is_active: false,
      status: VehicleStatus.INACTIVE,
    });

    return this.findOne(id);
  }

  async updateStatus(id: string, status: VehicleStatus): Promise<Vehicle> {
    await this.findOne(id);

    await this.vehicleRepository.update(id, { status });

    return this.findOne(id);
  }

  async getExpiringVehicles(days: number = 30): Promise<Vehicle[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.vehicleRepository.find({
      where: {
        expiry_date: futureDate,
        is_active: true,
        status: VehicleStatus.ACTIVE,
      },
      relations: ['identity_group'],
      order: { expiry_date: 'ASC' },
    });
  }

  async getExpiredVehicles(): Promise<Vehicle[]> {
    const currentDate = new Date();

    return this.vehicleRepository.find({
      where: {
        expiry_date: currentDate,
        is_active: true,
      },
      relations: ['identity_group'],
      order: { expiry_date: 'ASC' },
    });
  }
}
