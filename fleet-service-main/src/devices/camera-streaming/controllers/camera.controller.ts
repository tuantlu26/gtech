import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseUUIDPipe,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CameraService } from '../services/camera.service';
import { CreateCameraDto } from '../dto/create-camera.dto';
import { UpdateCameraDto } from '../dto/update-camera.dto';
import { CameraQueryDto } from '../dto/camera-query.dto';
import { Camera } from '../entities/camera.entity';
import { EncodingDevice } from '../../encoding-device/entities/encoding-device.entity';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';

@ApiTags('Cameras')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices/cameras')
export class CameraController {
  private readonly logger = new Logger(CameraController.name);

  constructor(private readonly cameraService: CameraService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new camera' })
  @ApiResponse({
    status: 201,
    description: 'Camera created successfully',
    type: Camera,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async create(@Body() createCameraDto: CreateCameraDto): Promise<Camera> {
    return this.cameraService.create(createCameraDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cameras with filtering and pagination' })
  @ApiResponse({
    status: 200,
    description: 'List of cameras',
    schema: {
      type: 'object',
      properties: {
        cameras: {
          type: 'array',
          items: { $ref: '#/components/schemas/Camera' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  })
  async findAll(@Query() query: CameraQueryDto): Promise<{
    cameras: Camera[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.cameraService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a camera by ID' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Camera found',
    type: Camera,
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Camera> {
    return this.cameraService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a camera' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Camera updated successfully',
    type: Camera,
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCameraDto: UpdateCameraDto,
  ): Promise<Camera> {
    this.logger.log(
      `Updating camera ${id} with data: ${JSON.stringify(updateCameraDto)}`,
    );

    try {
      const updatedCamera = await this.cameraService.update(
        id,
        updateCameraDto,
      );
      this.logger.log(`Successfully updated camera ${id}`);
      return updatedCamera;
    } catch (error) {
      this.logger.error(
        `Failed to update camera ${id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a camera' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 204,
    description: 'Camera deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.cameraService.remove(id);
  }

  @Get('device-area/:deviceAreaId')
  @ApiOperation({ summary: 'Get cameras by device area' })
  @ApiParam({ name: 'deviceAreaId', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Cameras in device area',
    type: [Camera],
  })
  async findByDeviceArea(
    @Param('deviceAreaId', ParseUUIDPipe) deviceAreaId: string,
  ): Promise<Camera[]> {
    return this.cameraService.findByDeviceArea(deviceAreaId);
  }

  @Get('encoding-device/:encodingDeviceId')
  @ApiOperation({ summary: 'Get cameras by encoding device' })
  @ApiParam({ name: 'encodingDeviceId', description: 'Encoding device ID' })
  @ApiResponse({
    status: 200,
    description: 'Cameras managed by encoding device',
    type: [Camera],
  })
  async findByEncodingDevice(
    @Param('encodingDeviceId', ParseUUIDPipe) encodingDeviceId: string,
  ): Promise<Camera[]> {
    return this.cameraService.findByEncodingDevice(encodingDeviceId);
  }

  @Post(':id/test-connection')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Test camera connection' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Connection test result',
    schema: {
      type: 'object',
      properties: {
        isConnected: { type: 'boolean' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async testConnection(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ isConnected: boolean }> {
    return this.cameraService.testConnection(id);
  }

  @Post(':id/area/assign')
  @ApiOperation({ summary: 'Assign an area to a camera' })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Area assigned successfully',
    type: Camera,
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  @ApiResponse({ status: 400, description: 'Invalid area ID' })
  async assignAreaToCamera(
    @Param('id', ParseUUIDPipe) cameraId: string,
    @Body() body: { area_id: string },
  ): Promise<Camera> {
    return this.cameraService.assignAreaToCamera(cameraId, body.area_id);
  }

  @Patch(':id/area')
  @ApiOperation({
    summary: 'Update camera area with refresh',
    description:
      'Updates camera area and ensures device area relationships are refreshed',
  })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Camera area updated successfully',
    type: Camera,
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  @ApiResponse({ status: 400, description: 'Invalid area ID' })
  async updateCameraArea(
    @Param('id', ParseUUIDPipe) cameraId: string,
    @Body() body: { device_area_id: string },
  ): Promise<Camera> {
    return this.cameraService.update(cameraId, {
      device_area_id: body.device_area_id,
    });
  }

  @Post(':id/area/remove')
  @ApiOperation({
    summary: 'Remove area assignment from a camera (Not Allowed)',
    description:
      'Always returns error - device area is required for all cameras',
  })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Device area is required and cannot be removed',
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async removeAreaFromCamera(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<never> {
    return this.cameraService.removeAreaFromCamera(cameraId);
  }

  @Get(':id/related-encoding-devices')
  @ApiOperation({
    summary: 'Get related encoding devices for a camera (same area)',
  })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Related encoding devices in the same area',
    type: [EncodingDevice],
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async getRelatedEncodingDevices(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<EncodingDevice[]> {
    return this.cameraService.getRelatedEncodingDevices(cameraId);
  }

  @Post(':id/encoding-devices/assign')
  @ApiOperation({ summary: 'Assign encoding devices to a camera' })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding devices assigned successfully',
    type: Camera,
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  @ApiResponse({ status: 400, description: 'Invalid encoding device IDs' })
  async assignEncodingDevices(
    @Param('id', ParseUUIDPipe) cameraId: string,
    @Body() body: { encoding_device_ids: string[] },
  ): Promise<Camera> {
    return this.cameraService.assignEncodingDevices(
      cameraId,
      body.encoding_device_ids,
    );
  }

  @Post(':id/encoding-devices/remove')
  @ApiOperation({ summary: 'Remove encoding device from camera' })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding device removed successfully',
    type: Camera,
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async removeEncodingDevices(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<Camera> {
    return this.cameraService.removeEncodingDevices(cameraId);
  }

  @Get(':id/encoding-devices')
  @ApiOperation({ summary: 'Get all encoding devices for a camera' })
  @ApiParam({ name: 'id', description: 'Camera UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding devices for the camera',
    type: [EncodingDevice],
  })
  @ApiResponse({ status: 404, description: 'Camera not found' })
  async getEncodingDevicesForCamera(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<EncodingDevice[]> {
    return this.cameraService.getEncodingDevicesForCamera(cameraId);
  }
}
