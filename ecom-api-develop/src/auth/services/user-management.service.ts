import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UpdateUserMetadataDto } from '../dto/update-user-metadata.dto';

export interface PaginatedUsers {
  users: User[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

@Injectable()
export class UserManagementService {
  private readonly logger = new Logger(UserManagementService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getAllUsers(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<PaginatedUsers> {
    const offset = (page - 1) * limit;

    let queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder = queryBuilder.where(
        'user.phone_number ILIKE :search OR user.full_name ILIKE :search OR user.email ILIKE :search',
        { search: `%${search}%` },
      );
    }

    const [users, total] = await queryBuilder
      .orderBy('user.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    const pages = Math.ceil(total / limit);

    return {
      users,
      total,
      page,
      limit,
      pages,
    };
  }

  async getUserById(id: number): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    return user;
  }

  async updateUser(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check email uniqueness if email is being updated
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUserWithEmail = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });
      if (existingUserWithEmail && existingUserWithEmail.id !== id) {
        throw new ConflictException('Email already exists');
      }
    }

    const updateData: Partial<User> = { ...updateUserDto };

    // Hash password if provided
    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    await this.userRepository.update(id, updateData);

    const updatedUser = await this.getUserById(id);
    if (!updatedUser) {
      throw new NotFoundException('User not found after update');
    }

    this.logger.log(`User ${id} updated successfully`);
    return updatedUser;
  }

  async updateUserMetadata(
    id: number,
    updateUserMetadataDto: UpdateUserMetadataDto,
  ): Promise<User> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updateData: Partial<User> = {
      metadata: updateUserMetadataDto.metadata,
    };

    await this.userRepository.update(id, updateData);

    const updatedUser = await this.getUserById(id);
    if (!updatedUser) {
      throw new NotFoundException('User not found after update');
    }

    this.logger.log(`User ${id} metadata updated successfully`);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<void> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.delete(id);
    this.logger.log(`User ${id} deleted successfully`);
  }

  async toggleUserStatus(id: number, isActive: boolean): Promise<User> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.update(id, { is_active: isActive });

    const updatedUser = await this.getUserById(id);
    if (!updatedUser) {
      throw new NotFoundException('User not found after update');
    }

    this.logger.log(
      `User ${id} ${isActive ? 'activated' : 'deactivated'} successfully`,
    );
    return updatedUser;
  }

  async getUserStats(): Promise<{
    total: number;
    active: number;
    verified: number;
    withPassword: number;
  }> {
    const [total, active, verified, withPassword] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { is_active: true } }),
      this.userRepository.count({ where: { is_phone_verified: true } }),
      this.userRepository
        .createQueryBuilder('user')
        .where('user.password IS NOT NULL')
        .getCount(),
    ]);

    return {
      total,
      active,
      verified,
      withPassword,
    };
  }
}
