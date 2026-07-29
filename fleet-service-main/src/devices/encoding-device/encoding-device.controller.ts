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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { EncodingDeviceService } from './encoding-device.service';
import { CreateEncodingDeviceDto } from './dto/create-encoding-device.dto';
import { UpdateEncodingDeviceDto } from './dto/update-encoding-device.dto';
import { EncodingDeviceQueryDto } from './dto/encoding-device-query.dto';
import { AssignCamerasDto } from './dto/assign-cameras.dto';
import { EncodingDevice } from './entities/encoding-device.entity';
import { Camera } from '../camera-streaming/entities/camera.entity';
import { PaginatedEncodingDeviceResponse } from './dto/encoding-device-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Encoding Devices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices/encoding-devices')
export class EncodingDeviceController {
  constructor(private readonly encodingDeviceService: EncodingDeviceService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new encoding device' })
  @ApiResponse({
    status: 201,
    description: 'Encoding device created successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Device address already exists' })
  async createEncodingDevice(
    @Body() createEncodingDeviceDto: CreateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.createEncodingDevice(
      createEncodingDeviceDto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get all encoding devices with filtering and camera count',
  })
  @ApiResponse({
    status: 200,
    description: 'List of encoding devices with camera count',
    type: 'PaginatedEncodingDeviceResponse',
  })
  async getEncodingDevices(
    @Query() query: EncodingDeviceQueryDto,
  ): Promise<PaginatedEncodingDeviceResponse> {
    return this.encodingDeviceService.getEncodingDevices(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an encoding device by ID' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding device found',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async getEncodingDeviceById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.getEncodingDeviceById(id);
  }

  @Get(':id/with-cameras')
  @ApiOperation({ summary: 'Get an encoding device with all its cameras' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding device with cameras found',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async getEncodingDeviceWithCameras(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.getEncodingDeviceWithCameras(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Encoding device updated successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  @ApiResponse({ status: 409, description: 'Device address already exists' })
  async updateEncodingDevice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateEncodingDeviceDto: UpdateEncodingDeviceDto,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.updateEncodingDevice(
      id,
      updateEncodingDeviceDto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 204,
    description: 'Encoding device deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async deleteEncodingDevice(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.encodingDeviceService.deleteEncodingDevice(id);
  }

  @Post(':id/test-connection')
  @ApiOperation({ summary: 'Test connection to an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Connection test result',
    schema: {
      type: 'object',
      properties: {
        connected: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async testDeviceConnection(@Param('id', ParseUUIDPipe) id: string) {
    try {
      const isConnected =
        await this.encodingDeviceService.testDeviceConnection(id);
      return {
        connected: isConnected,
        message: isConnected ? 'Connection successful' : 'Connection failed',
      };
    } catch (error) {
      return {
        connected: false,
        message: error.message,
      };
    }
  }

  @Post(':id/area/assign')
  @ApiOperation({ summary: 'Assign an area to an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Area assigned successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  @ApiResponse({ status: 400, description: 'Invalid area ID' })
  async assignAreaToDevice(
    @Param('id', ParseUUIDPipe) deviceId: string,
    @Body() body: { area_id: string },
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.assignAreaToDevice(
      deviceId,
      body.area_id,
    );
  }

  @Post(':id/area/remove')
  @ApiOperation({ summary: 'Remove area from an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Area removed successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async removeAreaFromDevice(
    @Param('id', ParseUUIDPipe) deviceId: string,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.removeAreaFromDevice(deviceId);
  }

  @Get(':id/related-cameras')
  @ApiOperation({
    summary: 'Get related cameras for an encoding device (same area)',
  })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Related cameras in the same area',
    type: [Camera],
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async getRelatedCameras(
    @Param('id', ParseUUIDPipe) deviceId: string,
  ): Promise<Camera[]> {
    return this.encodingDeviceService.getRelatedCameras(deviceId);
  }

  @Post(':id/cameras/assign')
  @ApiOperation({ summary: 'Assign cameras to an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Cameras assigned successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  @ApiResponse({ status: 400, description: 'Invalid camera IDs' })
  async assignCameras(
    @Param('id', ParseUUIDPipe) deviceId: string,
    @Body() assignCamerasDto: AssignCamerasDto,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.assignCameras(
      deviceId,
      assignCamerasDto.camera_ids,
    );
  }

  @Post(':id/cameras/remove')
  @ApiOperation({ summary: 'Remove cameras from an encoding device' })
  @ApiParam({ name: 'id', description: 'Encoding device UUID' })
  @ApiResponse({
    status: 200,
    description: 'Cameras removed successfully',
    type: EncodingDevice,
  })
  @ApiResponse({ status: 404, description: 'Encoding device not found' })
  async removeCameras(
    @Param('id', ParseUUIDPipe) deviceId: string,
    @Body() assignCamerasDto: AssignCamerasDto,
  ): Promise<EncodingDevice> {
    return this.encodingDeviceService.removeCameras(
      deviceId,
      assignCamerasDto.camera_ids,
    );
  }

  @Get('/test/health')
  @ApiOperation({ summary: 'Health check endpoint for encoding devices' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  async healthCheck() {
    return {
      status: 'ok',
      service: 'encoding-device',
      timestamp: new Date().toISOString(),
    };
  }
}
