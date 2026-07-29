import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IdentityGroup } from '../entities/identity-group.entity';
import { CreateIdentityGroupDto } from '../dto/create-identity-group.dto';
import { UpdateIdentityGroupDto } from '../dto/update-identity-group.dto';

@Injectable()
export class IdentityGroupService {
  constructor(
    @InjectRepository(IdentityGroup)
    private readonly identityGroupRepository: Repository<IdentityGroup>,
  ) {}

  /**
   * Creates a new identity group
   */
  async createIdentityGroup(
    createDto: CreateIdentityGroupDto,
  ): Promise<IdentityGroup> {
    // Check if group name and code already exist
    await this.validateUniqueGroupName(createDto.group_name);
    await this.validateUniqueCode(createDto.code);

    const identityGroup = this.identityGroupRepository.create(createDto);

    try {
      const savedGroup = await this.identityGroupRepository.save(identityGroup);
      return savedGroup;
    } catch (error) {
      if (error.code === '23505') {
        // Unique constraint violation
        throw new ConflictException('Group name or code already exists');
      }
      throw error;
    }
  }

  /**
   * Retrieves all identity groups
   */
  async findAllIdentityGroups(): Promise<IdentityGroup[]> {
    return this.identityGroupRepository.find({
      where: { is_active: true },
      relations: ['classifications'],
      order: { group_name: 'ASC' },
    });
  }

  /**
   * Retrieves a specific identity group by ID
   */
  async findIdentityGroupById(id: string): Promise<IdentityGroup> {
    const identityGroup = await this.identityGroupRepository.findOne({
      where: { id, is_active: true },
      relations: ['classifications'],
    });

    if (!identityGroup) {
      throw new NotFoundException(`Identity group with ID ${id} not found`);
    }

    return identityGroup;
  }

  /**
   * Updates an existing identity group
   */
  async updateIdentityGroup(
    id: string,
    updateDto: UpdateIdentityGroupDto,
  ): Promise<IdentityGroup> {
    const identityGroup = await this.findIdentityGroupById(id);

    // Check if group name is being updated and validate uniqueness
    if (
      updateDto.group_name &&
      updateDto.group_name !== identityGroup.group_name
    ) {
      await this.validateUniqueGroupName(updateDto.group_name, id);
    }

    // Check if code is being updated and validate uniqueness
    if (updateDto.code && updateDto.code !== identityGroup.code) {
      await this.validateUniqueCode(updateDto.code, id);
    }

    Object.assign(identityGroup, updateDto);

    try {
      const updatedGroup =
        await this.identityGroupRepository.save(identityGroup);
      return updatedGroup;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Group name or code already exists');
      }
      throw error;
    }
  }

  /**
   * Soft deletes an identity group by setting is_active to false
   */
  async deleteIdentityGroup(id: string): Promise<void> {
    const identityGroup = await this.findIdentityGroupById(id);

    identityGroup.is_active = false;
    await this.identityGroupRepository.save(identityGroup);
  }

  /**
   * Permanently deletes an identity group (hard delete)
   */
  async permanentDeleteIdentityGroup(id: string): Promise<void> {
    const identityGroup = await this.identityGroupRepository.findOne({
      where: { id },
      relations: ['classifications'],
    });

    if (!identityGroup) {
      throw new NotFoundException(`Identity group with ID ${id} not found`);
    }

    // Check if there are active classifications using this group
    if (
      identityGroup.classifications &&
      identityGroup.classifications.length > 0
    ) {
      throw new ConflictException(
        'Cannot delete identity group that has associated classifications',
      );
    }

    await this.identityGroupRepository.remove(identityGroup);
  }

  /**
   * Validates that group name is unique
   */
  private async validateUniqueGroupName(
    groupName: string,
    excludeId?: string,
  ): Promise<void> {
    const existingGroup = await this.identityGroupRepository.findOne({
      where: { group_name: groupName, is_active: true },
    });

    if (existingGroup && existingGroup.id !== excludeId) {
      throw new ConflictException(`Group name '${groupName}' already exists`);
    }
  }

  /**
   * Validates that group code is unique
   */
  private async validateUniqueCode(
    code: string,
    excludeId?: string,
  ): Promise<void> {
    const existingGroup = await this.identityGroupRepository.findOne({
      where: { code, is_active: true },
    });

    if (existingGroup && existingGroup.id !== excludeId) {
      throw new ConflictException(`Group code '${code}' already exists`);
    }
  }
}
