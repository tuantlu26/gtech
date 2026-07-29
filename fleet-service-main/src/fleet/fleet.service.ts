import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateFleetDto } from './dto/create-fleet.dto';
import { UpdateFleetDto } from './dto/update-fleet.dto';
import {
  FleetQueryDto,
  FleetQueryResult,
  FleetSortBy,
} from './dto/fleet-query.dto';
import { Fleet } from './entities/fleet.entity';
import { FleetBankTransfer } from './entities/fleet-bank-transfer.entity';
import {
  FileService,
  UploadedImage,
  ImageProcessingOptions,
} from '../shared/services/file.service';

@Injectable()
export class FleetService {
  constructor(
    @InjectRepository(Fleet)
    private fleetRepository: Repository<Fleet>,
    @InjectRepository(FleetBankTransfer)
    private fleetBankTransferRepository: Repository<FleetBankTransfer>,
    private readonly fileService: FileService,
  ) {}

  async create(createFleetDto: CreateFleetDto): Promise<Fleet> {
    const { bank_transfers, ...fleetData } = createFleetDto;

    // Create the fleet first
    const fleet = this.fleetRepository.create(fleetData);
    const savedFleet = await this.fleetRepository.save(fleet);

    // Create bank transfers if provided
    if (bank_transfers && bank_transfers.length > 0) {
      await this.createBankTransfers(savedFleet.id, bank_transfers);
    }

    // Return fleet with bank transfers
    return this.findOne(savedFleet.id);
  }

  findAll(): Promise<Fleet[]> {
    return this.fleetRepository.find({
      relations: ['bank_transfers'],
    });
  }

  async findAllWithFilters(queryDto: FleetQueryDto): Promise<FleetQueryResult> {
    const {
      search,
      phoneNumber,
      hasImages,
      hasPolicy,
      is_active,
      createdAfter,
      createdBefore,
      updatedAfter,
      updatedBefore,
      minBusCount,
      maxBusCount,
      includeBusCount,
      includeBuses,
      includeInactive = true,
      page,
      limit,
      sortBy,
      sortOrder,
    } = queryDto;

    const queryBuilder = this.fleetRepository.createQueryBuilder('fleet');

    // Handle is_active filter with priority over includeInactive
    if (is_active !== undefined) {
      queryBuilder.andWhere('fleet.is_active = :isActive', {
        isActive: is_active,
      });
    } else if (!includeInactive) {
      // Fallback to includeInactive logic for backward compatibility
      queryBuilder.andWhere('fleet.is_active = :isActive', { isActive: true });
    }

    // Determine if we need GROUP BY for bus count operations
    const needsGroupBy =
      minBusCount !== undefined ||
      maxBusCount !== undefined ||
      includeBusCount ||
      sortBy === FleetSortBy.BUS_COUNT;

    // Add relationships if needed
    if (includeBuses) {
      queryBuilder.leftJoinAndSelect('fleet.buses', 'buses');
    } else if (needsGroupBy) {
      queryBuilder.leftJoin('fleet.buses', 'buses');
    }

    // Only include bank transfers when not using GROUP BY to avoid SQL errors
    if (!needsGroupBy) {
      queryBuilder.leftJoinAndSelect('fleet.bank_transfers', 'bank_transfers');
    }

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        '(LOWER(fleet.name) LIKE LOWER(:search) OR LOWER(fleet.description) LIKE LOWER(:search) OR LOWER(fleet.phone_number) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (phoneNumber) {
      queryBuilder.andWhere('fleet.phone_number = :phoneNumber', {
        phoneNumber,
      });
    }

    if (hasImages !== undefined) {
      if (hasImages) {
        queryBuilder.andWhere(
          'fleet.images IS NOT NULL AND jsonb_array_length(fleet.images) > 0',
        );
      } else {
        queryBuilder.andWhere(
          '(fleet.images IS NULL OR jsonb_array_length(fleet.images) = 0)',
        );
      }
    }

    if (hasPolicy !== undefined) {
      if (hasPolicy) {
        queryBuilder.andWhere(
          "fleet.policy IS NOT NULL AND fleet.policy != ''",
        );
      } else {
        queryBuilder.andWhere("(fleet.policy IS NULL OR fleet.policy = '')");
      }
    }

    if (createdAfter) {
      queryBuilder.andWhere('fleet.created_at >= :createdAfter', {
        createdAfter,
      });
    }

    if (createdBefore) {
      queryBuilder.andWhere('fleet.created_at <= :createdBefore', {
        createdBefore,
      });
    }

    if (updatedAfter) {
      queryBuilder.andWhere('fleet.updated_at >= :updatedAfter', {
        updatedAfter,
      });
    }

    if (updatedBefore) {
      queryBuilder.andWhere('fleet.updated_at <= :updatedBefore', {
        updatedBefore,
      });
    }

    // Bus count filters
    if (needsGroupBy) {
      queryBuilder.addSelect('COUNT(buses.id)', 'bus_count');
      queryBuilder.groupBy('fleet.id');

      if (minBusCount !== undefined) {
        queryBuilder.having('COUNT(buses.id) >= :minBusCount', { minBusCount });
      }

      if (maxBusCount !== undefined) {
        queryBuilder.having('COUNT(buses.id) <= :maxBusCount', { maxBusCount });
      }
    }

    // Apply sorting
    this.applySorting(queryBuilder, sortBy, sortOrder);

    // Get total count before pagination
    const totalQuery = queryBuilder.clone();
    const total = await totalQuery.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Execute query
    let fleets: Fleet[];
    if (needsGroupBy) {
      const rawResults = await queryBuilder.getRawAndEntities();
      fleets = rawResults.entities;

      // Add bus count to each fleet if requested
      if (includeBusCount) {
        fleets.forEach((fleet, index) => {
          (fleet as any).busCount = parseInt(
            rawResults.raw[index].bus_count,
            10,
          );
        });
      }

      // Manually load bank transfers for these fleets since we couldn't join them
      if (fleets.length > 0) {
        const fleetIds = fleets.map((fleet) => fleet.id);
        const bankTransfers = await this.fleetBankTransferRepository
          .createQueryBuilder('bankTransfer')
          .where('bankTransfer.fleet_id IN (:...fleetIds)', { fleetIds })
          .getMany();

        // Group bank transfers by fleet_id
        const bankTransfersByFleet = bankTransfers.reduce(
          (acc, bt) => {
            if (!acc[bt.fleet_id]) {
              acc[bt.fleet_id] = [];
            }
            acc[bt.fleet_id].push(bt);
            return acc;
          },
          {} as Record<string, typeof bankTransfers>,
        );

        // Assign bank transfers to their respective fleets
        fleets.forEach((fleet) => {
          fleet.bank_transfers = bankTransfersByFleet[fleet.id] || [];
        });
      }
    } else {
      fleets = await queryBuilder.getMany();
    }

    const totalPages = Math.ceil(total / limit);

    return {
      fleets,
      total,
      page,
      limit,
      totalPages,
    };
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<Fleet>,
    sortBy: FleetSortBy,
    sortOrder: 'ASC' | 'DESC',
  ): void {
    switch (sortBy) {
      case FleetSortBy.NAME:
        queryBuilder.orderBy('fleet.name', sortOrder);
        break;
      case FleetSortBy.CREATED_AT:
        queryBuilder.orderBy('fleet.created_at', sortOrder);
        break;
      case FleetSortBy.UPDATED_AT:
        queryBuilder.orderBy('fleet.updated_at', sortOrder);
        break;
      case FleetSortBy.BUS_COUNT:
        queryBuilder.orderBy('bus_count', sortOrder);
        break;
      default:
        queryBuilder.orderBy('fleet.created_at', sortOrder);
    }
  }

  async findOne(id: string): Promise<Fleet> {
    const fleet = await this.fleetRepository.findOne({
      where: { id },
      relations: ['bank_transfers'],
    });
    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${id} not found`);
    }
    return fleet;
  }

  async findOneIncludeInactive(id: string): Promise<Fleet> {
    const fleet = await this.fleetRepository.findOne({
      where: { id },
      relations: ['bank_transfers'],
    });
    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${id} not found`);
    }
    return fleet;
  }

  async update(id: string, updateFleetDto: UpdateFleetDto): Promise<Fleet> {
    const { bank_transfers, ...fleetData } = updateFleetDto;

    const fleet = await this.findOne(id);
    Object.assign(fleet, fleetData);
    await this.fleetRepository.save(fleet);

    // Update bank transfers if provided
    if (bank_transfers !== undefined) {
      // Remove existing bank transfers
      await this.fleetBankTransferRepository.delete({ fleet_id: id });

      // Create new bank transfers
      if (bank_transfers.length > 0) {
        await this.createBankTransfers(id, bank_transfers);
      }
    }

    // Return updated fleet with bank transfers
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    // Verify fleet exists before deactivating
    await this.findOneIncludeInactive(id);

    // Soft delete: set is_active to false instead of removing the record
    await this.fleetRepository.update(id, { is_active: false });
  }

  async activate(id: string): Promise<Fleet> {
    const fleet = await this.findOneIncludeInactive(id);
    fleet.is_active = true;
    return this.fleetRepository.save(fleet);
  }

  async deactivate(id: string): Promise<Fleet> {
    const fleet = await this.findOneIncludeInactive(id);
    fleet.is_active = false;
    return this.fleetRepository.save(fleet);
  }

  /**
   * Upload an image for a fleet
   */
  async uploadFleetImage(
    fleetId: string,
    file: Express.Multer.File,
    options: ImageProcessingOptions = { generateWebP: true },
  ): Promise<UploadedImage> {
    const fleet = await this.findOneIncludeInactive(fleetId);

    // Validate the image file
    this.fileService.validateImageFile(file);

    try {
      // Delete all existing images first (since we only want 1 image per fleet)
      if (fleet.images && fleet.images.length > 0) {
        const deletePromises = fleet.images.map((image) =>
          this.fileService.deleteImage(image),
        );
        await Promise.all(deletePromises);
      }

      // Upload the new image with processing
      const uploadedImage = await this.fileService.uploadImage(
        file,
        `fleets/${fleetId}`,
        options,
      );

      // Update the fleet entity with only the new image (replace all existing)
      await this.fleetRepository.update(fleetId, { images: [uploadedImage] });

      return uploadedImage;
    } catch (error) {
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }
  }

  /**
   * Delete a specific image from a fleet
   */
  async deleteFleetImage(fleetId: string, imageId: string): Promise<void> {
    const fleet = await this.findOneIncludeInactive(fleetId);

    if (!fleet.images || fleet.images.length === 0) {
      throw new NotFoundException('No images found for this fleet');
    }

    const imageToDelete = fleet.images.find((img) => img.id === imageId);
    if (!imageToDelete) {
      throw new NotFoundException(`Image with ID ${imageId} not found`);
    }

    try {
      // Delete from cloud storage
      await this.fileService.deleteImage(imageToDelete);

      // Remove from database
      const updatedImages = fleet.images.filter((img) => img.id !== imageId);
      await this.fleetRepository.update(fleetId, { images: updatedImages });
    } catch (error) {
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
    }
  }

  /**
   * Delete all images for a fleet
   */
  async deleteAllFleetImages(fleetId: string): Promise<void> {
    const fleet = await this.findOneIncludeInactive(fleetId);

    if (!fleet.images || fleet.images.length === 0) {
      return;
    }

    try {
      // Delete all images from cloud storage
      const deletePromises = fleet.images.map((image) =>
        this.fileService.deleteImage(image),
      );
      await Promise.all(deletePromises);

      // Clear images from database
      await this.fleetRepository.update(fleetId, { images: null });
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete all images: ${error.message}`,
      );
    }
  }

  /**
   * Get all images for a fleet
   */
  async getFleetImages(fleetId: string): Promise<UploadedImage[]> {
    const fleet = await this.findOneIncludeInactive(fleetId);
    return fleet.images || [];
  }

  /**
   * Reorder fleet images
   */
  async reorderFleetImages(
    fleetId: string,
    imageIds: string[],
  ): Promise<UploadedImage[]> {
    const fleet = await this.findOneIncludeInactive(fleetId);

    if (!fleet.images || fleet.images.length === 0) {
      throw new NotFoundException('No images found for this fleet');
    }

    // Validate that all provided image IDs exist
    const existingImageIds = fleet.images.map((img) => img.id);
    const invalidIds = imageIds.filter((id) => !existingImageIds.includes(id));

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid image IDs: ${invalidIds.join(', ')}`,
      );
    }

    if (imageIds.length !== fleet.images.length) {
      throw new BadRequestException(
        'All image IDs must be provided for reordering',
      );
    }

    // Reorder images based on provided order
    const reorderedImages = imageIds.map((id) =>
      fleet.images.find((img) => img.id === id),
    );

    await this.fleetRepository.update(fleetId, { images: reorderedImages });

    return reorderedImages;
  }

  /**
   * Creates bank transfer information for a fleet
   */
  private async createBankTransfers(
    fleetId: string,
    bankTransfersData: any[],
  ): Promise<void> {
    for (const data of bankTransfersData) {
      const bankTransfer = this.fleetBankTransferRepository.create({
        ...data,
        fleet_id: fleetId,
      });
      await this.fleetBankTransferRepository.save(bankTransfer);
    }
  }
}
