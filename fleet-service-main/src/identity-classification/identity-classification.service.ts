import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { IdentityClassification } from './entities/identity-classification.entity';
import { CreateIdentityClassificationDto } from './dto/create-identity-classification.dto';
import { UpdateIdentityClassificationDto } from './dto/update-identity-classification.dto';
import { IdentityClassificationQueryDto } from './dto/identity-classification-query.dto';
import {
  IdentityClassificationResponseDto,
  PaginatedIdentityClassificationResponseDto,
} from './dto/identity-classification-response.dto';

@Injectable()
export class IdentityClassificationService {
  constructor(
    @InjectRepository(IdentityClassification)
    private readonly identityRepository: Repository<IdentityClassification>,
  ) {}

  /**
   * Creates a new identity classification
   */
  async createIdentityClassification(
    createDto: CreateIdentityClassificationDto,
  ): Promise<IdentityClassificationResponseDto> {
    // Check if classification code already exists
    await this.validateUniqueCode(createDto.classification_code);

    const identityClassification = this.identityRepository.create(createDto);

    try {
      const savedClassification = await this.identityRepository.save(
        identityClassification,
      );
      return savedClassification;
    } catch (error) {
      if (error.code === '23505') {
        // Unique constraint violation
        throw new ConflictException('Classification code already exists');
      }
      throw error;
    }
  }

  /**
   * Retrieves all identity classifications with optional filtering and pagination
   */
  async findAllIdentityClassifications(
    queryDto: IdentityClassificationQueryDto,
  ): Promise<PaginatedIdentityClassificationResponseDto> {
    const {
      page = 1,
      limit = 10,
      classification_name,
      classification_code,
      identity_group_id,
      type,
      status,
      is_active,
      search,
    } = queryDto;

    const queryBuilder = this.identityRepository.createQueryBuilder('identity');

    // Apply filters
    if (classification_name) {
      queryBuilder.andWhere('identity.classification_name ILIKE :name', {
        name: `%${classification_name}%`,
      });
    }

    if (classification_code) {
      queryBuilder.andWhere('identity.classification_code ILIKE :code', {
        code: `%${classification_code}%`,
      });
    }

    if (identity_group_id) {
      queryBuilder.andWhere('identity.identity_group_id = :groupId', {
        groupId: identity_group_id,
      });
    }

    if (type) {
      queryBuilder.andWhere('identity.type = :type', { type });
    }

    if (status) {
      queryBuilder.andWhere('identity.status = :status', { status });
    }

    if (is_active !== undefined) {
      queryBuilder.andWhere('identity.is_active = :isActive', {
        isActive: is_active,
      });
    }

    // Global search across name and code
    if (search) {
      queryBuilder.andWhere(
        '(identity.classification_name ILIKE :search OR identity.classification_code ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Include identity group relation
    queryBuilder.leftJoinAndSelect('identity.identity_group', 'group');

    // Order by creation date (newest first)
    queryBuilder.orderBy('identity.created_at', 'DESC');

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Retrieves a specific identity classification by ID
   */
  async findIdentityClassificationById(
    id: string,
  ): Promise<IdentityClassificationResponseDto> {
    const identityClassification = await this.identityRepository.findOne({
      where: { id, is_active: true },
      relations: ['identity_group'],
    });

    if (!identityClassification) {
      throw new NotFoundException(
        `Identity classification with ID ${id} not found`,
      );
    }

    return identityClassification;
  }

  /**
   * Updates an existing identity classification
   */
  async updateIdentityClassification(
    id: string,
    updateDto: UpdateIdentityClassificationDto,
  ): Promise<IdentityClassificationResponseDto> {
    const identityClassification =
      await this.findIdentityClassificationById(id);

    // Check if classification code is being updated and validate uniqueness
    if (
      updateDto.classification_code &&
      updateDto.classification_code !==
        identityClassification.classification_code
    ) {
      await this.validateUniqueCode(updateDto.classification_code, id);
    }

    Object.assign(identityClassification, updateDto);

    try {
      const updatedClassification = await this.identityRepository.save(
        identityClassification,
      );
      return updatedClassification;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Classification code already exists');
      }
      throw error;
    }
  }

  /**
   * Soft deletes an identity classification by setting is_active to false
   */
  async deleteIdentityClassification(id: string): Promise<void> {
    const identityClassification =
      await this.findIdentityClassificationById(id);

    identityClassification.is_active = false;
    await this.identityRepository.save(identityClassification);
  }

  /**
   * Permanently deletes an identity classification (hard delete)
   */
  async permanentDeleteIdentityClassification(id: string): Promise<void> {
    const identityClassification = await this.identityRepository.findOne({
      where: { id },
    });

    if (!identityClassification) {
      throw new NotFoundException(
        `Identity classification with ID ${id} not found`,
      );
    }

    await this.identityRepository.remove(identityClassification);
  }

  /**
   * Retrieves distinct identity groups
   */
  async getIdentityGroups(): Promise<string[]> {
    const result = await this.identityRepository
      .createQueryBuilder('identity')
      .select('DISTINCT identity.identity_group', 'identity_group')
      .where('identity.is_active = :isActive', { isActive: true })
      .getRawMany();

    return result.map((item) => item.identity_group).filter(Boolean);
  }

  /**
   * Validates that classification code is unique
   */
  private async validateUniqueCode(
    code: string,
    excludeId?: string,
  ): Promise<void> {
    const existingClassification = await this.identityRepository.findOne({
      where: { classification_code: code, is_active: true },
    });

    if (existingClassification && existingClassification.id !== excludeId) {
      throw new ConflictException(
        `Classification code '${code}' already exists`,
      );
    }
  }
}
