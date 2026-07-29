import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DeviceDepartmentService } from './device-department.service';
import { CreateDeviceDepartmentDto } from './dto/create-device-department.dto';
import { DeviceDepartment } from './entities/device-department.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Device Departments')
@Controller('devices/departments')
@UseGuards(JwtAuthGuard)
export class DeviceDepartmentController {
  constructor(
    private readonly deviceDepartmentService: DeviceDepartmentService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new device department' })
  @ApiResponse({
    status: 201,
    description: 'Device department created successfully',
    type: DeviceDepartment,
  })
  async create(
    @Body() createDeviceDepartmentDto: CreateDeviceDepartmentDto,
  ): Promise<DeviceDepartment> {
    return this.deviceDepartmentService.create(createDeviceDepartmentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all device departments' })
  @ApiResponse({
    status: 200,
    description: 'List of device departments',
    type: [DeviceDepartment],
  })
  async findAll(): Promise<DeviceDepartment[]> {
    return this.deviceDepartmentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a device department by ID' })
  @ApiParam({ name: 'id', description: 'Device department ID' })
  @ApiResponse({
    status: 200,
    description: 'Device department details',
    type: DeviceDepartment,
  })
  async findOne(@Param('id') id: string): Promise<DeviceDepartment> {
    return this.deviceDepartmentService.findOne(id);
  }

  @Get(':id/hierarchy')
  @ApiOperation({ summary: 'Get department hierarchy path' })
  @ApiParam({ name: 'id', description: 'Device department ID' })
  @ApiResponse({
    status: 200,
    description: 'Department hierarchy',
    type: [DeviceDepartment],
  })
  async getHierarchy(@Param('id') id: string): Promise<DeviceDepartment[]> {
    return this.deviceDepartmentService.getHierarchy(id);
  }

  @Get(':id/children')
  @ApiOperation({ summary: 'Get child departments' })
  @ApiParam({ name: 'id', description: 'Parent department ID' })
  @ApiResponse({
    status: 200,
    description: 'Child departments',
    type: [DeviceDepartment],
  })
  async getChildren(@Param('id') id: string): Promise<DeviceDepartment[]> {
    return this.deviceDepartmentService.findChildren(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a device department' })
  @ApiParam({ name: 'id', description: 'Device department ID' })
  @ApiResponse({
    status: 200,
    description: 'Device department deleted successfully',
  })
  async remove(@Param('id') id: string): Promise<void> {
    return this.deviceDepartmentService.remove(id);
  }
}
