import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceArea } from '../entities/device-area.entity';
import { CreateDeviceAreaDto } from '../dto/create-device-area.dto';
import { UpdateDeviceAreaDto } from '../dto/update-device-area.dto';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { Camera } from '../../camera-streaming/entities/camera.entity';
import { DeviceAreaWithDevicesResponseDto } from '../dto/device-area-with-devices-response.dto';
import { BulkAssignDevicesDto } from '../dto/bulk-assign-devices.dto';

@Injectable()
export class DeviceAreaService {
  constructor(
    @InjectRepository(DeviceArea)
    private readonly deviceAreaRepository: Repository<DeviceArea>,
    @InjectRepository(EncodingDevice)
    private readonly encodingDeviceRepository: Repository<EncodingDevice>,
    @InjectRepository(Camera)
    private readonly cameraRepository: Repository<Camera>,
  ) {}

  async create(createDeviceAreaDto: CreateDeviceAreaDto): Promise<DeviceArea> {
    // Build hierarchy path
    const hierarchyPath = await this.buildHierarchyPath(
      createDeviceAreaDto.parent_area_id,
    );

    const deviceArea = this.deviceAreaRepository.create({
      ...createDeviceAreaDto,
      hierarchy_path: hierarchyPath,
    });

    return this.deviceAreaRepository.save(deviceArea);
  }

  async findAll(): Promise<DeviceArea[]> {
    return this.deviceAreaRepository.find({
      where: { is_active: true },
      relations: ['children'],
      order: { sequence_index: 'ASC' },
    });
  }

  async findOne(id: string): Promise<DeviceArea> {
    const area = await this.deviceAreaRepository.findOne({
      where: { id, is_active: true },
      relations: ['parent', 'children'],
    });

    if (!area) {
      throw new NotFoundException(`Device area with ID ${id} not found`);
    }

    return area;
  }

  async update(
    id: string,
    updateDto: UpdateDeviceAreaDto,
  ): Promise<DeviceArea> {
    // Load area without relations to avoid tracking issues
    const area = await this.deviceAreaRepository.findOne({
      where: { id, is_active: true },
    });

    if (!area) {
      throw new NotFoundException(`Device area with ID ${id} not found`);
    }

    // If parent_area_id is being changed, rebuild the hierarchy path
    if (
      updateDto.parent_area_id !== undefined &&
      updateDto.parent_area_id !== area.parent_area_id
    ) {
      // Validate parent area exists if provided
      if (updateDto.parent_area_id) {
        const parentArea = await this.deviceAreaRepository.findOne({
          where: { id: updateDto.parent_area_id, is_active: true },
        });
        if (!parentArea) {
          throw new NotFoundException(
            `Parent area with ID ${updateDto.parent_area_id} not found`,
          );
        }
      }

      // Rebuild hierarchy path
      const hierarchyPath = await this.buildHierarchyPath(
        updateDto.parent_area_id,
      );
      area.hierarchy_path = hierarchyPath;
    }

    // Apply updates explicitly to avoid issues with loaded relations
    if (updateDto.area_name !== undefined) {
      area.area_name = updateDto.area_name;
    }
    if (updateDto.description !== undefined) {
      area.description = updateDto.description;
    }
    if (updateDto.parent_area_id !== undefined) {
      area.parent_area_id = updateDto.parent_area_id;
    }
    if (updateDto.sequence_index !== undefined) {
      area.sequence_index = updateDto.sequence_index;
    }

    // Save the updated area
    const savedArea = await this.deviceAreaRepository.save(area);

    // Return the area with fresh relations loaded
    return this.deviceAreaRepository.findOne({
      where: { id: savedArea.id, is_active: true },
      relations: ['parent', 'children'],
    });
  }

  async findChildren(parentId: string): Promise<DeviceArea[]> {
    return this.deviceAreaRepository.find({
      where: { parent_area_id: parentId, is_active: true },
      relations: ['children'],
      order: { sequence_index: 'ASC' },
    });
  }

  async getHierarchy(areaId: string): Promise<DeviceArea[]> {
    const area = await this.findOne(areaId);
    const hierarchyIds = area.hierarchy_path;

    if (hierarchyIds.length === 0) {
      return [area];
    }

    const hierarchyAreas =
      await this.deviceAreaRepository.findByIds(hierarchyIds);

    // Sort by hierarchy order
    return hierarchyIds
      .map((id) => hierarchyAreas.find((area) => area.id === id))
      .filter(Boolean) as DeviceArea[];
  }

  /**
   * Remove a device area and all its children recursively (cascade deletion).
   * This method performs a soft delete by setting is_active to false.
   * All child areas in the hierarchy will be deleted automatically.
   *
   * @param id - The ID of the device area to remove
   * @throws {NotFoundException} When the area with the given ID is not found
   */
  async remove(id: string): Promise<void> {
    const area = await this.findOne(id);

    // Recursively delete all children first (cascade deletion)
    const children = await this.findChildren(id);
    for (const child of children) {
      await this.remove(child.id);
    }

    // Delete the area itself
    area.is_active = false;
    await this.deviceAreaRepository.save(area);
  }

  async getAreaWithDevices(
    areaId: string,
  ): Promise<DeviceAreaWithDevicesResponseDto> {
    // Verify the area exists
    await this.findOne(areaId);

    const [encodingDevices, cameras] = await Promise.all([
      this.encodingDeviceRepository.find({
        where: { device_area_id: areaId, is_active: true },
        relations: ['device_area'],
      }),
      this.cameraRepository.find({
        where: { device_area_id: areaId, is_active: true },
        relations: ['device_area'],
      }),
    ]);

    return {
      encoding_devices: encodingDevices,
      cameras: cameras,
    };
  }

  async bulkAssignDevices(
    areaId: string,
    bulkAssignDto: BulkAssignDevicesDto,
  ): Promise<DeviceAreaWithDevicesResponseDto> {
    // Verify the area exists
    await this.findOne(areaId);

    const updatePromises: Promise<any>[] = [];

    // Assign encoding devices
    if (
      bulkAssignDto.encoding_device_ids &&
      bulkAssignDto.encoding_device_ids.length > 0
    ) {
      const encodingDevicesPromise = this.encodingDeviceRepository
        .createQueryBuilder()
        .update(EncodingDevice)
        .set({ device_area_id: areaId })
        .whereInIds(bulkAssignDto.encoding_device_ids)
        .execute();
      updatePromises.push(encodingDevicesPromise);
    }

    // Assign cameras
    if (bulkAssignDto.camera_ids && bulkAssignDto.camera_ids.length > 0) {
      const camerasPromise = this.cameraRepository
        .createQueryBuilder()
        .update(Camera)
        .set({ device_area_id: areaId })
        .whereInIds(bulkAssignDto.camera_ids)
        .execute();
      updatePromises.push(camerasPromise);
    }

    await Promise.all(updatePromises);

    // Return the updated area with all devices
    return this.getAreaWithDevices(areaId);
  }

  private async buildHierarchyPath(parentAreaId?: string): Promise<string[]> {
    if (!parentAreaId) {
      return [];
    }

    const parent = await this.findOne(parentAreaId);
    return [...parent.hierarchy_path, parentAreaId];
  }
}
