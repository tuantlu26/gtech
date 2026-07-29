import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DeviceAreaService } from './services/device-area.service';
import { AreaSyncService } from './services/area-sync.service';
import { CreateDeviceAreaDto } from './dto/create-device-area.dto';
import { UpdateDeviceAreaDto } from './dto/update-device-area.dto';
import { BulkAssignDevicesDto } from './dto/bulk-assign-devices.dto';
import { DeviceAreaWithDevicesResponseDto } from './dto/device-area-with-devices-response.dto';
import { DeviceArea } from './entities/device-area.entity';
import { DeviceAreaSync } from './entities/device-area-sync.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Device Areas')
@Controller('devices/areas')
@UseGuards(JwtAuthGuard)
export class DeviceAreaController {
  constructor(
    private readonly deviceAreaService: DeviceAreaService,
    private readonly areaSyncService: AreaSyncService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new device area' })
  @ApiResponse({
    status: 201,
    description: 'Device area created successfully',
    type: DeviceArea,
  })
  async create(
    @Body() createDeviceAreaDto: CreateDeviceAreaDto,
  ): Promise<DeviceArea> {
    return this.deviceAreaService.create(createDeviceAreaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all device areas' })
  @ApiResponse({
    status: 200,
    description: 'List of device areas',
    type: [DeviceArea],
  })
  async findAll(): Promise<DeviceArea[]> {
    return this.deviceAreaService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a device area by ID' })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Device area details',
    type: DeviceArea,
  })
  async findOne(@Param('id') id: string): Promise<DeviceArea> {
    return this.deviceAreaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a device area' })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Device area updated successfully',
    type: DeviceArea,
  })
  @ApiResponse({ status: 404, description: 'Device area not found' })
  async update(
    @Param('id') id: string,
    @Body() updateDeviceAreaDto: UpdateDeviceAreaDto,
  ): Promise<DeviceArea> {
    return this.deviceAreaService.update(id, updateDeviceAreaDto);
  }

  @Get(':id/hierarchy')
  @ApiOperation({ summary: 'Get area hierarchy path' })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Area hierarchy',
    type: [DeviceArea],
  })
  async getHierarchy(@Param('id') id: string): Promise<DeviceArea[]> {
    return this.deviceAreaService.getHierarchy(id);
  }

  @Get(':id/children')
  @ApiOperation({ summary: 'Get child areas' })
  @ApiParam({ name: 'id', description: 'Parent area ID' })
  @ApiResponse({ status: 200, description: 'Child areas', type: [DeviceArea] })
  async getChildren(@Param('id') id: string): Promise<DeviceArea[]> {
    return this.deviceAreaService.findChildren(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a device area and all its children',
    description:
      'Performs cascade deletion - automatically removes all child areas in the hierarchy',
  })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Device area and all children deleted successfully',
  })
  async remove(@Param('id') id: string): Promise<void> {
    return this.deviceAreaService.remove(id);
  }

  @Get('sync/device/:deviceId')
  @ApiOperation({ summary: 'Get sync status for device areas' })
  @ApiParam({ name: 'deviceId', description: 'Device ID' })
  @ApiResponse({
    status: 200,
    description: 'Sync status',
    type: [DeviceAreaSync],
  })
  async getSyncStatus(
    @Param('deviceId') deviceId: string,
  ): Promise<DeviceAreaSync[]> {
    return this.areaSyncService.getSyncStatus(deviceId);
  }

  @Post('sync/device/:deviceId/retry')
  @ApiOperation({ summary: 'Retry failed synchronizations for a device' })
  @ApiParam({ name: 'deviceId', description: 'Device ID' })
  @ApiResponse({ status: 200, description: 'Sync retry result' })
  async retrySyncErrors(@Param('deviceId') deviceId: string) {
    return this.areaSyncService.retrySyncErrors(deviceId);
  }

  @Get(':id/devices')
  @ApiOperation({
    summary: 'Get all devices (encoding devices + cameras) in an area',
  })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'All devices in the area',
    type: DeviceAreaWithDevicesResponseDto,
  })
  async getAreaWithDevices(
    @Param('id') id: string,
  ): Promise<DeviceAreaWithDevicesResponseDto> {
    return this.deviceAreaService.getAreaWithDevices(id);
  }

  @Post(':id/assign-devices')
  @ApiOperation({ summary: 'Bulk assign multiple devices to an area' })
  @ApiParam({ name: 'id', description: 'Device area ID' })
  @ApiResponse({
    status: 200,
    description: 'Devices assigned successfully',
    type: DeviceAreaWithDevicesResponseDto,
  })
  async bulkAssignDevices(
    @Param('id') id: string,
    @Body() bulkAssignDto: BulkAssignDevicesDto,
  ): Promise<DeviceAreaWithDevicesResponseDto> {
    return this.deviceAreaService.bulkAssignDevices(id, bulkAssignDto);
  }
}
