import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin, AdminRole } from '../entities/admin.entity';
import { UpdateAdminDto } from '../dto/update-admin.dto';
import { CreateAdminDto } from '../dto/create-admin.dto';

export interface PaginatedAdmins {
  admins: Admin[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

@Injectable()
export class AdminManagementService {
  private readonly logger = new Logger(AdminManagementService.name);

  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
  ) {}

  async getAllAdmins(
    page: number = 1,
    limit: number = 10,
    role?: AdminRole,
  ): Promise<PaginatedAdmins> {
    const offset = (page - 1) * limit;

    let queryBuilder = this.adminRepository.createQueryBuilder('admin');

    if (role) {
      queryBuilder = queryBuilder.where('admin.role = :role', { role });
    }

    const [admins, total] = await queryBuilder
      .orderBy('admin.created_at', 'DESC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    const pages = Math.ceil(total / limit);

    return {
      admins,
      total,
      page,
      limit,
      pages,
    };
  }

  async getAdminById(id: number): Promise<Admin | null> {
    const admin = await this.adminRepository.findOne({
      where: { id },
    });

    return admin;
  }

  async createAdmin(createAdminDto: CreateAdminDto): Promise<Admin> {
    // Check if email already exists
    const existingAdmin = await this.adminRepository.findOne({
      where: { email: createAdminDto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createAdminDto.password, 10);

    const admin = this.adminRepository.create({
      ...createAdminDto,
      password: hashedPassword,
    });

    const savedAdmin = await this.adminRepository.save(admin);
    this.logger.log(`Admin created with ID: ${savedAdmin.id}`);

    return savedAdmin;
  }

  async updateAdmin(
    id: number,
    updateAdminDto: UpdateAdminDto,
    currentAdmin: Admin,
  ): Promise<Admin> {
    const admin = await this.getAdminById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Prevent admins from modifying their own role or status unless they are super admin
    if (admin.id === currentAdmin.id) {
      if (updateAdminDto.role && currentAdmin.role !== AdminRole.SUPER_ADMIN) {
        throw new BadRequestException(
          'You cannot modify your own role unless you are a super admin',
        );
      }
      if (updateAdminDto.is_active === false) {
        throw new BadRequestException('You cannot deactivate your own account');
      }
    }

    // Check email uniqueness if email is being updated
    if (updateAdminDto.email && updateAdminDto.email !== admin.email) {
      const existingAdminWithEmail = await this.adminRepository.findOne({
        where: { email: updateAdminDto.email },
      });
      if (existingAdminWithEmail && existingAdminWithEmail.id !== id) {
        throw new ConflictException('Email already exists');
      }
    }

    const updateData: Partial<Admin> = { ...updateAdminDto };

    // Hash password if provided
    if (updateAdminDto.password) {
      updateData.password = await bcrypt.hash(updateAdminDto.password, 10);
    }

    await this.adminRepository.update(id, updateData);

    const updatedAdmin = await this.getAdminById(id);
    if (!updatedAdmin) {
      throw new NotFoundException('Admin not found after update');
    }

    this.logger.log(`Admin ${id} updated successfully`);
    return updatedAdmin;
  }

  async deleteAdmin(id: number, currentAdmin: Admin): Promise<void> {
    const admin = await this.getAdminById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Prevent admins from deleting themselves
    if (admin.id === currentAdmin.id) {
      throw new BadRequestException('You cannot delete your own account');
    }

    await this.adminRepository.delete(id);
    this.logger.log(`Admin ${id} deleted successfully`);
  }

  async toggleAdminStatus(
    id: number,
    isActive: boolean,
    currentAdmin?: Admin,
  ): Promise<Admin> {
    const admin = await this.getAdminById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Prevent admins from deactivating themselves
    if (currentAdmin && admin.id === currentAdmin.id && !isActive) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    await this.adminRepository.update(id, { is_active: isActive });

    const updatedAdmin = await this.getAdminById(id);
    if (!updatedAdmin) {
      throw new NotFoundException('Admin not found after update');
    }

    this.logger.log(
      `Admin ${id} ${isActive ? 'activated' : 'deactivated'} successfully`,
    );
    return updatedAdmin;
  }

  async getAdminStats(): Promise<{
    total: number;
    active: number;
    by_role: {
      super_admin: number;
      admin: number;
      moderator: number;
    };
  }> {
    const [total, active, superAdminCount, adminCount, moderatorCount] =
      await Promise.all([
        this.adminRepository.count(),
        this.adminRepository.count({ where: { is_active: true } }),
        this.adminRepository.count({ where: { role: AdminRole.SUPER_ADMIN } }),
        this.adminRepository.count({ where: { role: AdminRole.ADMIN } }),
        this.adminRepository.count({ where: { role: AdminRole.MODERATOR } }),
      ]);

    return {
      total,
      active,
      by_role: {
        super_admin: superAdminCount,
        admin: adminCount,
        moderator: moderatorCount,
      },
    };
  }
}
