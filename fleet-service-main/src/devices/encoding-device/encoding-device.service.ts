import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EncodingDevice } from './entities/encoding-device.entity';
import { DeviceArea } from '../device-area/entities/device-area.entity';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { CreateEncodingDeviceDto } from './dto/create-encoding-device.dto';
import { UpdateEncodingDeviceDto } from './dto/update-encoding-device.dto';
import { EncodingDeviceQueryDto } from './dto/encoding-device-query.dto';
import {
  EncodingDeviceWithCameraCountResponseDto,
  PaginatedEncodingDeviceResponse,
} from './dto/encoding-device-response.dto';
import { HikvisionConnector } from '../connectors/hikvision/hikvision.connector';
import { DeviceAreaService } from '../device-area/services/device-area.service';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

@Injectable()
export class EncodingDeviceService {
  private readonly logger = new Logger(EncodingDeviceService.name);

  constructor(
    @InjectRepository(EncodingDevice)
    private readonly encodingDeviceRepository: Repository<EncodingDevice>,
    @InjectRepository(DeviceArea)
    private readonly deviceAreaRepository: Repository<DeviceArea>,
    @InjectRepository(Camera)
    private readonly cameraRepository: Repository<Camera>,
    private readonly hikvisionConnector: HikvisionConnector,
    private readonly deviceAreaService: DeviceAreaService,
  ) {}

  async createEncodingDevice(
    createDto: CreateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    const existingDevice = await this.encodingDeviceRepository.findOne({
      where: { device_address: createDto.device_address },
    });

    if (existingDevice) {
      throw new ConflictException(
        `Device with address ${createDto.device_address} already exists`,
      );
    }

    let deviceAreaId: string | undefined = createDto.device_area_id;

    // Create new area if requested
    if (createDto.create_area_with_device_name) {
      const newArea = await this.deviceAreaService.create({
        area_name: createDto.device_name,
        description: `Auto-created area for device: ${createDto.device_name}`,
      });
      deviceAreaId = newArea.id;
    } else if (createDto.device_area_id) {
      // Validate that the provided area exists
      const area = await this.deviceAreaRepository.findOne({
        where: { id: createDto.device_area_id },
      });
      if (!area) {
        throw new BadRequestException(
          `Device area with ID ${createDto.device_area_id} not found`,
        );
      }
    }

    const encodingDevice = this.encodingDeviceRepository.create({
      ...createDto,
      device_area_id: deviceAreaId,
    });

    const savedDevice =
      await this.encodingDeviceRepository.save(encodingDevice);

    try {
      await this.testDeviceConnection(savedDevice.id);
    } catch (error) {
      this.logger.warn(
        `Failed to test connection for device ${savedDevice.id}:`,
        error.message,
      );
    }

    return this.getEncodingDeviceById(savedDevice.id);
  }

  async getEncodingDevices(
    query: EncodingDeviceQueryDto,
  ): Promise<PaginatedEncodingDeviceResponse> {
    const {
      page = 1,
      limit = 10,
      search,
      brand,
      access_protocol,
      is_connected,
      is_active,
      sort_by = 'created_at',
      sort_order = 'DESC',
    } = query;

    // Build base query for counting total
    const baseQueryBuilder = this.encodingDeviceRepository
      .createQueryBuilder('device')
      .leftJoin('device.device_area', 'area');

    if (search) {
      baseQueryBuilder.andWhere(
        '(device.device_name ILIKE :search OR device.device_address ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (brand) {
      baseQueryBuilder.andWhere('device.brand = :brand', { brand });
    }

    if (access_protocol) {
      baseQueryBuilder.andWhere('device.access_protocol = :access_protocol', {
        access_protocol,
      });
    }

    if (is_connected !== undefined) {
      baseQueryBuilder.andWhere('device.is_connected = :is_connected', {
        is_connected,
      });
    }

    if (is_active !== undefined) {
      baseQueryBuilder.andWhere('device.is_active = :is_active', { is_active });
    }

    // Get total count
    const total = await baseQueryBuilder.getCount();

    // Build query for data with camera count
    const queryBuilder = this.encodingDeviceRepository
      .createQueryBuilder('device')
      .leftJoinAndSelect('device.device_area', 'area')
      .leftJoin('device.cameras', 'cameras')
      .addSelect('COUNT(cameras.id)', 'camera_count')
      .groupBy('device.id')
      .addGroupBy('area.id');

    // Apply same filters to data query
    if (search) {
      queryBuilder.andWhere(
        '(device.device_name ILIKE :search OR device.device_address ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (brand) {
      queryBuilder.andWhere('device.brand = :brand', { brand });
    }

    if (access_protocol) {
      queryBuilder.andWhere('device.access_protocol = :access_protocol', {
        access_protocol,
      });
    }

    if (is_connected !== undefined) {
      queryBuilder.andWhere('device.is_connected = :is_connected', {
        is_connected,
      });
    }

    if (is_active !== undefined) {
      queryBuilder.andWhere('device.is_active = :is_active', { is_active });
    }

    queryBuilder.orderBy(`device.${sort_by}`, sort_order);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const rawAndEntities = await queryBuilder.getRawAndEntities();

    // Transform the results to include camera_count
    const data: EncodingDeviceWithCameraCountResponseDto[] =
      rawAndEntities.entities.map((device, index) => ({
        ...device,
        camera_count: parseInt(rawAndEntities.raw[index].camera_count) || 0,
      }));

    return {
      data,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getEncodingDeviceById(id: string): Promise<EncodingDevice> {
    const device = await this.encodingDeviceRepository.findOne({
      where: { id },
      relations: ['device_area', 'cameras'],
    });

    if (!device) {
      throw new NotFoundException(`Encoding device with ID ${id} not found`);
    }

    return device;
  }

  async getEncodingDeviceWithCameras(id: string): Promise<EncodingDevice> {
    const device = await this.encodingDeviceRepository.findOne({
      where: { id },
      relations: ['device_area', 'cameras', 'cameras.device_area'],
    });

    if (!device) {
      throw new NotFoundException(`Encoding device with ID ${id} not found`);
    }

    return device;
  }

  async updateEncodingDevice(
    id: string,
    updateDto: UpdateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    const device = await this.getEncodingDeviceById(id);

    if (
      updateDto.device_address &&
      updateDto.device_address !== device.device_address
    ) {
      const existingDevice = await this.encodingDeviceRepository.findOne({
        where: { device_address: updateDto.device_address },
      });

      if (existingDevice) {
        throw new ConflictException(
          `Device with address ${updateDto.device_address} already exists`,
        );
      }
    }

    // Handle area assignment for update
    if (updateDto.create_area_with_device_name) {
      const newArea = await this.deviceAreaService.create({
        area_name: updateDto.device_name || device.device_name,
        description: `Auto-created area for device: ${updateDto.device_name || device.device_name}`,
      });
      device.device_area_id = newArea.id;
    } else if (updateDto.device_area_id !== undefined) {
      if (updateDto.device_area_id) {
        // Validate that the provided area exists
        const area = await this.deviceAreaRepository.findOne({
          where: { id: updateDto.device_area_id },
        });
        if (!area) {
          throw new BadRequestException(
            `Device area with ID ${updateDto.device_area_id} not found`,
          );
        }
      }
      device.device_area_id = updateDto.device_area_id;
    }

    Object.assign(device, updateDto);

    await this.encodingDeviceRepository.save(device);

    return this.getEncodingDeviceById(id);
  }

  async deleteEncodingDevice(id: string): Promise<void> {
    const device = await this.getEncodingDeviceWithCameras(id);

    // First, unassign all cameras from this encoding device
    if (device.cameras && device.cameras.length > 0) {
      const cameraIds = device.cameras.map((camera) => camera.id);
      await this.cameraRepository
        .createQueryBuilder()
        .update()
        .set({ encoding_device_id: null })
        .whereInIds(cameraIds)
        .execute();
    }

    // Now we can safely delete the encoding device
    await this.encodingDeviceRepository.remove(device);
  }

  async testDeviceConnection(id: string): Promise<boolean> {
    const device = await this.getEncodingDeviceById(id);

    try {
      const connectionConfig = {
        deviceId: device.id,
        deviceAddress: device.device_address,
        devicePort: device.device_port,
        username: device.user_name,
        password: device.password,
        protocol: device.access_protocol,
        encryptedConnection: device.encrypted_add,
      };

      const isConnected =
        await this.hikvisionConnector.testConnection(connectionConfig);

      await this.encodingDeviceRepository.update(id, {
        is_connected: isConnected,
        last_connection_test: new Date(),
      });

      return isConnected;
    } catch (error) {
      this.logger.error(
        `Connection test failed for device ${id}:`,
        error.message,
      );

      await this.encodingDeviceRepository.update(id, {
        is_connected: false,
        last_connection_test: new Date(),
      });

      throw error;
    }
  }

  async assignAreaToDevice(
    deviceId: string,
    areaId: string,
  ): Promise<EncodingDevice> {
    const device = await this.getEncodingDeviceById(deviceId);

    // Validate that the area exists
    const area = await this.deviceAreaRepository.findOne({
      where: { id: areaId },
    });
    if (!area) {
      throw new BadRequestException(`Device area with ID ${areaId} not found`);
    }

    device.device_area_id = areaId;

    await this.encodingDeviceRepository.save(device);
    return this.getEncodingDeviceById(deviceId);
  }

  async removeAreaFromDevice(deviceId: string): Promise<EncodingDevice> {
    const device = await this.getEncodingDeviceById(deviceId);

    device.device_area_id = null;

    await this.encodingDeviceRepository.save(device);
    return this.getEncodingDeviceById(deviceId);
  }

  async getRelatedCameras(deviceId: string): Promise<Camera[]> {
    const device = await this.getEncodingDeviceById(deviceId);

    if (!device.device_area_id) {
      return [];
    }

    return this.cameraRepository.find({
      where: {
        device_area_id: device.device_area_id,
        is_active: true,
      },
      relations: ['device_area'],
    });
  }

  async assignCameras(
    deviceId: string,
    cameraIds: string[],
  ): Promise<EncodingDevice> {
    const device = await this.encodingDeviceRepository.findOne({
      where: { id: deviceId },
      relations: ['cameras'],
    });

    if (!device) {
      throw new NotFoundException(
        `Encoding device with ID ${deviceId} not found`,
      );
    }

    // Validate all cameras exist
    const cameras = await this.cameraRepository.findByIds(cameraIds);

    if (cameras.length !== cameraIds.length) {
      const foundIds = cameras.map((camera) => camera.id);
      const missingIds = cameraIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(
        `Cameras not found: ${missingIds.join(', ')}`,
      );
    }

    // Update cameras to point to this encoding device
    await this.cameraRepository
      .createQueryBuilder()
      .update()
      .set({ encoding_device_id: deviceId })
      .whereInIds(cameraIds)
      .execute();

    return this.getEncodingDeviceWithCameras(deviceId);
  }

  async removeCameras(
    deviceId: string,
    cameraIds: string[],
  ): Promise<EncodingDevice> {
    const device = await this.encodingDeviceRepository.findOne({
      where: { id: deviceId },
      relations: ['cameras'],
    });

    if (!device) {
      throw new NotFoundException(
        `Encoding device with ID ${deviceId} not found`,
      );
    }

    // Remove cameras by setting their encoding_device_id to null
    await this.cameraRepository
      .createQueryBuilder()
      .update()
      .set({ encoding_device_id: null })
      .whereInIds(cameraIds)
      .execute();

    return this.getEncodingDeviceWithCameras(deviceId);
  }
}
