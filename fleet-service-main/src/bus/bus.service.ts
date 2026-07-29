import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bus } from './entities/bus.entity';
import { CreateBusDto } from './dto/create-bus.dto';
import { UpdateBusDto } from './dto/update-bus.dto';
import { Fleet } from '../fleet/entities/fleet.entity';
import {
  FileService,
  UploadedImage,
  ImageProcessingOptions,
} from '../shared/services/file.service';
import { SearchBusDto, SearchBusResult, SortOrder } from './dto/search-bus.dto';

@Injectable()
export class BusService {
  constructor(
    @InjectRepository(Bus)
    private busRepository: Repository<Bus>,
    @InjectRepository(Fleet)
    private fleetRepository: Repository<Fleet>,
    private readonly fileService: FileService,
  ) {}

  async create(fleetId: string, createBusDto: CreateBusDto) {
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    const existingBus = await this.busRepository.findOne({
      where: { license_plate: createBusDto.license_plate },
    });

    if (existingBus) {
      throw new ConflictException(
        `Bus with license plate ${createBusDto.license_plate} already exists.`,
      );
    }

    const bus = this.busRepository.create({
      ...createBusDto,
      fleet_id: fleetId,
    });
    return this.busRepository.save(bus);
  }

  async findAllByFleet(fleetId: string, includeInactive: boolean = true) {
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    const whereCondition: any = { fleet_id: fleetId };
    if (!includeInactive) {
      whereCondition.is_active = true;
    }

    return this.busRepository.find({
      where: whereCondition,
      relations: ['fleet'],
    });
  }

  async findOneInFleet(
    fleetId: string,
    id: string,
    includeInactive: boolean = true,
  ) {
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    const whereCondition: any = { id, fleet_id: fleetId };
    if (!includeInactive) {
      whereCondition.is_active = true;
    }

    const bus = await this.busRepository.findOne({
      where: whereCondition,
      relations: ['fleet'],
    });

    if (!bus) {
      throw new NotFoundException(
        `Bus with ID ${id} not found in fleet ${fleetId}`,
      );
    }

    return bus;
  }

  async findOneInFleetIncludeInactive(fleetId: string, id: string) {
    return this.findOneInFleet(fleetId, id, true);
  }

  async updateInFleet(fleetId: string, id: string, updateBusDto: UpdateBusDto) {
    const bus = await this.findOneInFleet(fleetId, id);

    if (
      updateBusDto.license_plate &&
      updateBusDto.license_plate !== bus.license_plate
    ) {
      const existingBus = await this.busRepository.findOne({
        where: { license_plate: updateBusDto.license_plate },
      });

      if (existingBus) {
        throw new ConflictException(
          `Bus with license plate ${updateBusDto.license_plate} already exists.`,
        );
      }
    }

    Object.assign(bus, updateBusDto);
    return this.busRepository.save(bus);
  }

  async removeFromFleet(fleetId: string, id: string) {
    // Verify bus exists before deactivating
    await this.findOneInFleetIncludeInactive(fleetId, id);

    // Soft delete: set is_active to false instead of removing the record
    await this.busRepository.update(id, { is_active: false });
  }

  async activateBus(fleetId: string, id: string): Promise<Bus> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, id);
    bus.is_active = true;
    return this.busRepository.save(bus);
  }

  async deactivateBus(fleetId: string, id: string): Promise<Bus> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, id);
    bus.is_active = false;
    return this.busRepository.save(bus);
  }

  /**
   * Upload an image for a bus
   */
  async uploadBusImage(
    fleetId: string,
    busId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, busId);

    // Validate the image file
    this.fileService.validateImageFile(file);

    try {
      // Upload the image with processing
      const uploadedImage = await this.fileService.uploadImage(
        file,
        `buses/${busId}`,
        options,
      );

      // Update the bus entity with the new image
      const currentImages = bus.images || [];
      const updatedImages = [...currentImages, uploadedImage];

      await this.busRepository.update(busId, { images: updatedImages });

      return uploadedImage;
    } catch (error) {
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }
  }

  /**
   * Delete a specific image from a bus
   */
  async deleteBusImage(
    fleetId: string,
    busId: string,
    imageId: string,
  ): Promise<void> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, busId);

    if (!bus.images || bus.images.length === 0) {
      throw new NotFoundException('No images found for this bus');
    }

    const imageToDelete = bus.images.find((img) => img.id === imageId);
    if (!imageToDelete) {
      throw new NotFoundException(`Image with ID ${imageId} not found`);
    }

    try {
      // Delete from cloud storage
      await this.fileService.deleteImage(imageToDelete);

      // Remove from database
      const updatedImages = bus.images.filter((img) => img.id !== imageId);
      await this.busRepository.update(busId, { images: updatedImages });
    } catch (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  /**
   * Delete all images for a bus
   */
  async deleteAllBusImages(fleetId: string, busId: string): Promise<void> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, busId);

    if (!bus.images || bus.images.length === 0) {
      return;
    }

    try {
      // Delete all images from cloud storage
      const deletePromises = bus.images.map((image) =>
        this.fileService.deleteImage(image),
      );
      await Promise.all(deletePromises);

      // Clear images from database
      await this.busRepository.update(busId, { images: null });
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete all images: ${error.message}`,
      );
    }
  }

  /**
   * Get all images for a bus
   */
  async getBusImages(fleetId: string, busId: string): Promise<UploadedImage[]> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, busId);
    return bus.images || [];
  }

  /**
   * Reorder bus images
   */
  async reorderBusImages(
    fleetId: string,
    busId: string,
    imageIds: string[],
  ): Promise<UploadedImage[]> {
    const bus = await this.findOneInFleetIncludeInactive(fleetId, busId);

    if (!bus.images || bus.images.length === 0) {
      throw new NotFoundException('No images found for this bus');
    }

    // Validate that all provided imageIds exist
    const existingImageIds = bus.images.map((img) => img.id);
    const invalidIds = imageIds.filter((id) => !existingImageIds.includes(id));

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid image IDs: ${invalidIds.join(', ')}`,
      );
    }

    // Reorder images according to the provided order
    const reorderedImages = imageIds
      .map((id) => bus.images.find((img) => img.id === id))
      .filter(Boolean) as UploadedImage[];

    // Update the bus with reordered images
    await this.busRepository.update(busId, { images: reorderedImages });

    return reorderedImages;
  }

  /**
   * Search buses in a fleet with comprehensive filtering and pagination
   */
  async searchInFleet(
    fleetId: string,
    searchDto: SearchBusDto,
  ): Promise<SearchBusResult> {
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    const {
      search,
      fromPlaceId,
      toPlaceId,
      departureDate,
      numTickets,
      busTypes,
      brands,
      minSeats,
      maxSeats,
      isActive,
      hasImages,
      page,
      limit,
      sortBy,
      sortOrder,
    } = searchDto;

    let queryBuilder = this.busRepository
      .createQueryBuilder('bus')
      .leftJoinAndSelect('bus.fleet', 'fleet')
      .where('bus.fleet_id = :fleetId', { fleetId });

    // Add schedule-based joins if route search is requested
    if (fromPlaceId || toPlaceId || departureDate) {
      queryBuilder = queryBuilder
        .leftJoin('bus.schedules', 'schedule')
        .leftJoin('schedule.dropoffs', 'dropoffs')
        .leftJoin('schedule.departure_place', 'departure_place')
        .leftJoin('dropoffs.arrival_place', 'dropoff_arrival_place')
        .andWhere('schedule.status = :scheduleStatus', {
          scheduleStatus: 'active',
        });
    }

    // Apply route-based filters
    if (fromPlaceId) {
      queryBuilder.andWhere('departure_place.id = :fromPlaceId', {
        fromPlaceId,
      });
    }

    if (toPlaceId) {
      queryBuilder.andWhere('dropoff_arrival_place.id = :toPlaceId', {
        toPlaceId,
      });
    }

    if (departureDate) {
      // Convert departure date to day of week (0-6, where 0 is Sunday)
      const date = new Date(departureDate);
      const dayOfWeek = date.getDay();
      queryBuilder.andWhere('schedule.days_of_week::jsonb @> :dayOfWeek', {
        dayOfWeek: JSON.stringify([dayOfWeek]),
      });
    }

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        '(LOWER(bus.license_plate) LIKE LOWER(:search) OR ' +
          'LOWER(bus.brand) LIKE LOWER(:search) OR ' +
          'LOWER(bus.model) LIKE LOWER(:search) OR ' +
          'LOWER(bus.description) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    // Apply bus types filter
    if (busTypes && busTypes.length > 0) {
      queryBuilder.andWhere('bus.bus_type IN (:...busTypes)', { busTypes });
    }

    // Apply brands filter
    if (brands && brands.length > 0) {
      queryBuilder.andWhere('LOWER(bus.brand) IN (:...brands)', {
        brands: brands.map((brand) => brand.toLowerCase()),
      });
    }

    // Apply seats range filter
    if (minSeats !== undefined) {
      queryBuilder.andWhere('bus.seats >= :minSeats', { minSeats });
    }
    if (maxSeats !== undefined) {
      queryBuilder.andWhere('bus.seats <= :maxSeats', { maxSeats });
    }

    // Apply numTickets filter (ensure bus has at least the required seats)
    if (numTickets !== undefined) {
      queryBuilder.andWhere('bus.seats >= :numTickets', { numTickets });
    }

    // Apply active status filter
    if (isActive !== undefined) {
      queryBuilder.andWhere('bus.is_active = :isActive', { isActive });
    }

    // Apply images filter
    if (hasImages !== undefined) {
      if (hasImages) {
        queryBuilder.andWhere(
          'bus.images IS NOT NULL AND jsonb_array_length(bus.images) > 0',
        );
      } else {
        queryBuilder.andWhere(
          '(bus.images IS NULL OR jsonb_array_length(bus.images) = 0)',
        );
      }
    }

    // Group by bus to avoid duplicates when joining with schedules
    if (fromPlaceId || toPlaceId || departureDate) {
      queryBuilder.groupBy('bus.id, fleet.id');
    }

    // Apply sorting
    const validSortFields = {
      license_plate: 'bus.license_plate',
      brand: 'bus.brand',
      model: 'bus.model',
      seats: 'bus.seats',
      created_at: 'bus.created_at',
      updated_at: 'bus.updated_at',
    };

    const sortField = validSortFields[sortBy] || 'bus.created_at';
    const order = sortOrder === SortOrder.ASC ? 'ASC' : 'DESC';
    queryBuilder.orderBy(sortField, order);

    // Get total count before pagination
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const buses = await queryBuilder.getMany();

    const totalPages = Math.ceil(total / limit);

    return {
      buses,
      total,
      page,
      limit,
      totalPages,
    };
  }
}
