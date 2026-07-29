import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceDepartment } from './entities/device-department.entity';
import { CreateDeviceDepartmentDto } from './dto/create-device-department.dto';
import { UpdateDeviceDepartmentDto } from './dto/update-device-department.dto';

@Injectable()
export class DeviceDepartmentService {
  constructor(
    @InjectRepository(DeviceDepartment)
    private readonly deviceDepartmentRepository: Repository<DeviceDepartment>,
  ) {}

  async create(
    createDeviceDepartmentDto: CreateDeviceDepartmentDto,
  ): Promise<DeviceDepartment> {
    // Build hierarchy path
    const hierarchyPath = await this.buildHierarchyPath(
      createDeviceDepartmentDto.parent_department_id,
    );

    const deviceDepartment = this.deviceDepartmentRepository.create({
      ...createDeviceDepartmentDto,
      hierarchy_path: hierarchyPath,
    });

    return this.deviceDepartmentRepository.save(deviceDepartment);
  }

  async findAll(): Promise<DeviceDepartment[]> {
    return this.deviceDepartmentRepository.find({
      where: { is_active: true },
      relations: ['children'],
      order: { sequence_index: 'ASC' },
    });
  }

  async findOne(id: string): Promise<DeviceDepartment> {
    const department = await this.deviceDepartmentRepository.findOne({
      where: { id, is_active: true },
      relations: ['parent', 'children'],
    });

    if (!department) {
      throw new NotFoundException(`Device department with ID ${id} not found`);
    }

    return department;
  }

  async update(
    id: string,
    updateDeviceDepartmentDto: UpdateDeviceDepartmentDto,
  ): Promise<DeviceDepartment> {
    const department = await this.findOne(id);

    // Check if name is being updated and validate uniqueness
    if (updateDeviceDepartmentDto.department_name) {
      await this.validateUniqueName(
        updateDeviceDepartmentDto.department_name,
        department.parent_department_id,
        id,
      );
    }

    // If parent is being changed, rebuild hierarchy path
    if (updateDeviceDepartmentDto.parent_department_id !== undefined) {
      const newHierarchyPath = await this.buildHierarchyPath(
        updateDeviceDepartmentDto.parent_department_id,
      );
      updateDeviceDepartmentDto['hierarchy_path'] = newHierarchyPath;
    }

    Object.assign(department, updateDeviceDepartmentDto);
    return this.deviceDepartmentRepository.save(department);
  }

  async findChildren(parentId: string): Promise<DeviceDepartment[]> {
    return this.deviceDepartmentRepository.find({
      where: { parent_department_id: parentId, is_active: true },
      relations: ['children'],
      order: { sequence_index: 'ASC' },
    });
  }

  async getHierarchy(departmentId: string): Promise<DeviceDepartment[]> {
    const department = await this.findOne(departmentId);
    const hierarchyIds = department.hierarchy_path;

    if (hierarchyIds.length === 0) {
      return [department];
    }

    const hierarchyDepartments =
      await this.deviceDepartmentRepository.findByIds(hierarchyIds);

    // Sort by hierarchy order
    return hierarchyIds
      .map((id) => hierarchyDepartments.find((dept) => dept.id === id))
      .filter(Boolean) as DeviceDepartment[];
  }

  async getTreeStructure(): Promise<DeviceDepartment[]> {
    const rootDepartments = await this.deviceDepartmentRepository.find({
      where: { parent_department_id: null, is_active: true },
      relations: ['children', 'employees'],
      order: { sequence_index: 'ASC' },
    });

    // Children are already loaded via relations

    return rootDepartments;
  }

  async remove(id: string): Promise<void> {
    const department = await this.findOne(id);

    // Check if department has children
    const children = await this.findChildren(id);
    if (children.length > 0) {
      throw new BadRequestException(
        'Cannot delete department with children. Delete children first or move them to another parent.',
      );
    }

    department.is_active = false;
    await this.deviceDepartmentRepository.save(department);
  }

  private async validateUniqueName(
    name: string,
    parentId?: string,
    excludeId?: string,
  ): Promise<void> {
    const existingDepartment = await this.deviceDepartmentRepository.findOne({
      where: {
        department_name: name,
        parent_department_id: parentId || null,
        is_active: true,
      },
    });

    if (existingDepartment && existingDepartment.id !== excludeId) {
      throw new BadRequestException(
        `Department name '${name}' already exists at this level`,
      );
    }
  }

  private async buildHierarchyPath(
    parentDepartmentId?: string,
  ): Promise<string[]> {
    if (!parentDepartmentId) {
      return [];
    }

    const parent = await this.findOne(parentDepartmentId);
    return [...parent.hierarchy_path, parentDepartmentId];
  }
}
