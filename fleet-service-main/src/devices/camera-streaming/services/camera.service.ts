import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Camera } from '../entities/camera.entity';
import { CreateCameraDto } from '../dto/create-camera.dto';
import { UpdateCameraDto } from '../dto/update-camera.dto';
import { CameraQueryDto } from '../dto/camera-query.dto';
import { DeviceArea } from '../../device-area/entities/device-area.entity';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { DeviceAreaService } from '../../device-area/services/device-area.service';

@Injectable()
export class CameraService {
  private readonly logger = new Logger(CameraService.name);

  constructor(
    @InjectRepository(Camera)
    private readonly cameraRepository: Repository<Camera>,
    @InjectRepository(DeviceArea)
    private readonly deviceAreaRepository: Repository<DeviceArea>,
    @InjectRepository(EncodingDevice)
    private readonly encodingDeviceRepository: Repository<EncodingDevice>,
    private readonly deviceAreaService: DeviceAreaService,
  ) {}

  async create(createCameraDto: CreateCameraDto): Promise<Camera> {
    let encodingDevice: EncodingDevice | null = null;
    const deviceAreaId = createCameraDto.device_area_id;

    // Validate encoding device if provided
    if (createCameraDto.encoding_device_id) {
      encodingDevice = await this.encodingDeviceRepository.findOne({
        where: { id: createCameraDto.encoding_device_id },
      });

      if (!encodingDevice) {
        throw new BadRequestException(
          `Encoding device with ID ${createCameraDto.encoding_device_id} not found`,
        );
      }

      // Validate that device area matches encoding device's area if both are provided
      if (
        deviceAreaId &&
        encodingDevice.device_area_id &&
        encodingDevice.device_area_id !== deviceAreaId
      ) {
        throw new BadRequestException(
          `Camera device area ${deviceAreaId} does not match encoding device's area ${encodingDevice.device_area_id}`,
        );
      }
    }

    // Validate that the device area exists if provided
    if (deviceAreaId) {
      const area = await this.deviceAreaRepository.findOne({
        where: { id: deviceAreaId },
      });
      if (!area) {
        throw new BadRequestException(
          `Device area with ID ${deviceAreaId} not found`,
        );
      }
    }

    // Create camera
    const { encoding_device_id, ...cameraData } = createCameraDto;
    const camera = this.cameraRepository.create({
      ...cameraData,
      device_area_id: deviceAreaId,
      encoding_device_id: encoding_device_id,
    });

    return this.cameraRepository.save(camera);
  }

  async findAll(query: CameraQueryDto): Promise<{
    cameras: Camera[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      search,
      brand,
      camera_type,
      device_area_id,
      is_active,
      is_streaming,
      page = 1,
      limit = 20,
    } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.cameraRepository.createQueryBuilder('camera');

    if (search) {
      queryBuilder.andWhere('camera.name ILIKE :search', {
        search: `%${search}%`,
      });
    }

    if (brand) {
      queryBuilder.andWhere('camera.brand = :brand', { brand });
    }

    if (camera_type) {
      queryBuilder.andWhere('camera.camera_type = :camera_type', {
        camera_type,
      });
    }

    if (device_area_id) {
      queryBuilder.andWhere('camera.device_area_id = :device_area_id', {
        device_area_id,
      });
    }

    if (is_active !== undefined) {
      queryBuilder.andWhere('camera.is_active = :is_active', { is_active });
    }

    if (is_streaming !== undefined) {
      queryBuilder.andWhere('camera.is_streaming = :is_streaming', {
        is_streaming,
      });
    }

    queryBuilder
      .leftJoinAndSelect('camera.device_area', 'device_area')
      .leftJoinAndSelect('camera.encoding_device', 'encoding_device')
      .orderBy('camera.created_at', 'DESC')
      .skip(skip)
      .take(limit);

    const [cameras, total] = await queryBuilder.getManyAndCount();

    return {
      cameras,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Camera> {
    this.logger.debug(`Looking up camera with ID: ${id}`);
    const camera = await this.cameraRepository.findOne({
      where: { id },
      relations: ['device_area', 'encoding_device'],
    });

    if (!camera) {
      this.logger.error(`Camera not found with ID: ${id}`);
      throw new NotFoundException(`Camera with ID ${id} not found`);
    }

    this.logger.debug(
      `Found camera: ${camera.name} with area: ${camera.device_area?.area_name || 'none'} and encoding device: ${camera.encoding_device?.device_name || 'none'}`,
    );
    return camera;
  }

  async update(id: string, updateCameraDto: UpdateCameraDto): Promise<Camera> {
    // Load camera without relations to avoid tracking issues
    const camera = await this.cameraRepository.findOne({
      where: { id },
    });

    if (!camera) {
      throw new NotFoundException(`Camera with ID ${id} not found`);
    }

    const oldDeviceAreaId = camera.device_area_id;

    await this.validateUpdateData(updateCameraDto);
    const updatedCamera = await this.updateCameraData(camera, updateCameraDto);

    await this.handleAreaChangeEffects(
      oldDeviceAreaId,
      updatedCamera.device_area_id,
    );

    return this.getCameraWithRelations(id);
  }

  private async validateUpdateData(updateData: UpdateCameraDto): Promise<void> {
    if (updateData.device_area_id === undefined) {
      return;
    }

    if (updateData.device_area_id === '') {
      throw new BadRequestException('Device area ID cannot be an empty string');
    }

    if (updateData.device_area_id === null) {
      return;
    }

    await this.validateDeviceAreaExists(updateData.device_area_id);
  }

  private async validateDeviceAreaExists(areaId: string): Promise<void> {
    const area = await this.deviceAreaRepository.findOne({
      where: { id: areaId, is_active: true },
    });

    if (!area) {
      throw new BadRequestException(
        `Device area with ID ${areaId} not found or not active`,
      );
    }
  }

  private async updateCameraData(
    camera: Camera,
    updateData: UpdateCameraDto,
  ): Promise<Camera> {
    // Apply updates explicitly to avoid issues with loaded relations
    if (updateData.name !== undefined) {
      camera.name = updateData.name;
    }
    if (updateData.ip !== undefined) {
      camera.ip = updateData.ip;
    }
    if (updateData.port !== undefined) {
      camera.port = updateData.port;
    }
    if (updateData.username !== undefined) {
      camera.username = updateData.username;
    }
    if (updateData.password !== undefined) {
      camera.password = updateData.password;
    }
    if (updateData.path !== undefined) {
      camera.path = updateData.path;
    }
    if (updateData.brand !== undefined) {
      camera.brand = updateData.brand;
    }
    if (updateData.camera_type !== undefined) {
      camera.camera_type = updateData.camera_type;
    }
    if (updateData.model !== undefined) {
      camera.model = updateData.model;
    }
    if (updateData.resolution !== undefined) {
      camera.resolution = updateData.resolution;
    }
    if (updateData.frame_rate !== undefined) {
      camera.frame_rate = updateData.frame_rate;
    }
    if (updateData.device_area_id !== undefined) {
      camera.device_area_id = updateData.device_area_id;
    }
    if (updateData.encoding_device_id !== undefined) {
      camera.encoding_device_id = updateData.encoding_device_id;
    }

    return this.cameraRepository.save(camera);
  }

  private async handleAreaChangeEffects(
    oldAreaId: string | null,
    newAreaId: string | null,
  ): Promise<void> {
    if (oldAreaId === newAreaId) {
      return;
    }

    await this.refreshDeviceAreas(
      [oldAreaId, newAreaId].filter(Boolean) as string[],
    );
  }

  private async refreshDeviceAreas(areaIds: string[]): Promise<void> {
    const refreshPromises = areaIds.map((areaId) =>
      this.deviceAreaService.getAreaWithDevices(areaId).catch((error) => {
        this.logger.warn(
          `Background refresh failed for area ${areaId}: ${error.message}`,
        );
      }),
    );

    // Run refreshes in background without awaiting
    Promise.all(refreshPromises);
  }

  private async getCameraWithRelations(id: string): Promise<Camera> {
    const camera = await this.cameraRepository
      .createQueryBuilder('camera')
      .leftJoinAndSelect('camera.device_area', 'device_area')
      .leftJoinAndSelect('camera.encoding_device', 'encoding_device')
      .where('camera.id = :id', { id })
      .getOne();

    if (!camera) {
      throw new NotFoundException(`Camera with ID ${id} not found`);
    }

    return camera;
  }

  async remove(id: string): Promise<void> {
    const camera = await this.findOne(id);
    await this.cameraRepository.remove(camera);
  }

  async findByDeviceArea(deviceAreaId: string): Promise<Camera[]> {
    return this.cameraRepository.find({
      where: { device_area_id: deviceAreaId, is_active: true },
      relations: ['device_area', 'encoding_device'],
    });
  }

  async findByEncodingDevice(encodingDeviceId: string): Promise<Camera[]> {
    return this.cameraRepository.find({
      where: {
        encoding_device_id: encodingDeviceId,
        is_active: true,
      },
      relations: ['device_area', 'encoding_device'],
    });
  }

  async testConnection(id: string): Promise<{ isConnected: boolean }> {
    await this.findOne(id);
    // For now, just return a basic test
    // In a real implementation, you would ping the camera or test the RTSP connection
    return { isConnected: true };
  }

  async assignAreaToCamera(cameraId: string, areaId: string): Promise<Camera> {
    this.logger.log(`Assigning area ${areaId} to camera ${cameraId}`);
    const camera = await this.findOne(cameraId);

    // Validate that the area exists
    this.logger.debug(`Validating area exists: ${areaId}`);
    const area = await this.deviceAreaRepository.findOne({
      where: { id: areaId },
    });
    if (!area) {
      this.logger.error(`Area assignment failed - area ${areaId} not found`);
      throw new BadRequestException(`Device area with ID ${areaId} not found`);
    }

    this.logger.log(
      `Assigning camera ${camera.name} to area ${area.area_name}`,
    );
    camera.device_area_id = areaId;

    await this.cameraRepository.save(camera);
    this.logger.log(
      `Successfully assigned camera ${cameraId} to area ${areaId}`,
    );
    return this.findOne(cameraId);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async removeAreaFromCamera(_cameraId: string): Promise<never> {
    throw new BadRequestException(
      'Cannot remove area from camera. Device area is required for all cameras. Use assignAreaToCamera to change the area instead.',
    );
  }

  async getRelatedEncodingDevices(cameraId: string): Promise<EncodingDevice[]> {
    const camera = await this.findOne(cameraId);

    return this.encodingDeviceRepository.find({
      where: {
        device_area_id: camera.device_area_id,
        is_active: true,
      },
      relations: ['device_area'],
    });
  }

  async assignEncodingDevices(
    cameraId: string,
    encodingDeviceIds: string[],
  ): Promise<Camera> {
    this.logger.log(
      `Assigning encoding devices to camera ${cameraId}: ${encodingDeviceIds.join(', ')}`,
    );

    const camera = await this.cameraRepository.findOne({
      where: { id: cameraId },
      relations: ['encoding_device'],
    });

    if (!camera) {
      this.logger.error(
        `Camera not found for encoding device assignment: ${cameraId}`,
      );
      throw new NotFoundException(`Camera with ID ${cameraId} not found`);
    }

    // In many-to-one relationship, camera can only have one encoding device
    if (encodingDeviceIds.length > 1) {
      this.logger.error(
        `Attempted to assign multiple encoding devices to camera ${cameraId}`,
      );
      throw new BadRequestException(
        'Camera can only be assigned to one encoding device',
      );
    }

    if (encodingDeviceIds.length === 0) {
      this.logger.error(
        `No encoding device IDs provided for camera ${cameraId}`,
      );
      throw new BadRequestException('At least one encoding device ID required');
    }

    const encodingDeviceId = encodingDeviceIds[0];
    this.logger.debug(`Validating encoding device: ${encodingDeviceId}`);

    // Validate encoding device exists
    const encodingDevice = await this.encodingDeviceRepository.findOne({
      where: { id: encodingDeviceId },
    });

    if (!encodingDevice) {
      this.logger.error(`Encoding device not found: ${encodingDeviceId}`);
      throw new BadRequestException(
        `Encoding device with ID ${encodingDeviceId} not found`,
      );
    }

    this.logger.log(
      `Assigning camera ${camera.name} to encoding device ${encodingDevice.device_name}`,
    );
    camera.encoding_device_id = encodingDeviceId;
    await this.cameraRepository.save(camera);

    this.logger.log(
      `Successfully assigned camera ${cameraId} to encoding device ${encodingDeviceId}`,
    );
    return this.findOne(cameraId);
  }

  async removeEncodingDevices(cameraId: string): Promise<Camera> {
    this.logger.log(
      `Removing encoding device assignment from camera ${cameraId}`,
    );

    const camera = await this.cameraRepository.findOne({
      where: { id: cameraId },
      relations: ['encoding_device'],
    });

    if (!camera) {
      this.logger.error(
        `Camera not found for encoding device removal: ${cameraId}`,
      );
      throw new NotFoundException(`Camera with ID ${cameraId} not found`);
    }

    const oldEncodingDevice = camera.encoding_device?.device_name || 'none';
    this.logger.debug(
      `Removing encoding device assignment: ${oldEncodingDevice}`,
    );

    // Remove encoding device assignment
    camera.encoding_device_id = null;
    await this.cameraRepository.save(camera);

    this.logger.log(
      `Successfully removed encoding device assignment from camera ${cameraId}`,
    );
    return this.findOne(cameraId);
  }

  async getEncodingDevicesForCamera(
    cameraId: string,
  ): Promise<EncodingDevice[]> {
    const camera = await this.cameraRepository.findOne({
      where: { id: cameraId },
      relations: ['encoding_device'],
    });

    if (!camera) {
      throw new NotFoundException(`Camera with ID ${cameraId} not found`);
    }

    return camera.encoding_device ? [camera.encoding_device] : [];
  }
}
