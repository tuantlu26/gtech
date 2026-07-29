import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { VehicleService } from './vehicle.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleQueryDto, VehicleQueryResult } from './dto/vehicle-query.dto';
import { Vehicle, VehicleStatus } from './entities/vehicle.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('Vehicles')
@Auth()
@Controller({
  path: 'vehicles',
  version: '1',
})
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new vehicle',
    description:
      'Creates a new vehicle with access control information including identity group and expiry dates.',
  })
  @ApiBody({ type: CreateVehicleDto })
  @ApiResponse({
    status: 201,
    description: 'The vehicle has been successfully created.',
    type: Vehicle,
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed.' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - license plate already exists.',
  })
  create(@Body() createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    return this.vehicleService.create(createVehicleDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all vehicles with filtering and pagination',
    description:
      'Retrieves a paginated list of vehicles with comprehensive filtering options.',
  })
  @ApiQuery({ type: VehicleQueryDto })
  @ApiResponse({
    status: 200,
    description: 'Return paginated list of vehicles with filters applied.',
    type: VehicleQueryResult,
  })
  findAll(@Query() queryDto: VehicleQueryDto): Promise<VehicleQueryResult> {
    return this.vehicleService.findAll(queryDto);
  }

  @Get('expiring')
  @ApiOperation({
    summary: 'Get vehicles expiring soon',
    description:
      'Retrieves vehicles that will expire within the specified number of days.',
  })
  @ApiQuery({
    name: 'days',
    description: 'Number of days to look ahead for expiring vehicles',
    required: false,
    type: Number,
    example: 30,
  })
  @ApiResponse({
    status: 200,
    description: 'Return vehicles expiring within the specified time frame.',
    type: [Vehicle],
  })
  getExpiringVehicles(@Query('days') days: number = 30): Promise<Vehicle[]> {
    return this.vehicleService.getExpiringVehicles(days);
  }

  @Get('expired')
  @ApiOperation({
    summary: 'Get expired vehicles',
    description: 'Retrieves vehicles that have already expired.',
  })
  @ApiResponse({
    status: 200,
    description: 'Return expired vehicles.',
    type: [Vehicle],
  })
  getExpiredVehicles(): Promise<Vehicle[]> {
    return this.vehicleService.getExpiredVehicles();
  }

  @Get('license-plate/:licensePlate')
  @ApiOperation({
    summary: 'Get vehicle by license plate',
    description: 'Retrieves a vehicle by its license plate number.',
  })
  @ApiParam({
    name: 'licensePlate',
    type: 'string',
    description: 'The license plate number',
    example: '51F-123.45',
  })
  @ApiResponse({
    status: 200,
    description: 'Return the vehicle with the specified license plate.',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  findByLicensePlate(
    @Param('licensePlate') licensePlate: string,
  ): Promise<Vehicle> {
    return this.vehicleService.findByLicensePlate(licensePlate);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get vehicle by ID',
    description: 'Retrieves a specific vehicle by its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Return the vehicle with the specified ID.',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Vehicle> {
    return this.vehicleService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a vehicle',
    description: 'Updates an existing vehicle with new information.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateVehicleDto })
  @ApiResponse({
    status: 200,
    description: 'The vehicle has been successfully updated.',
    type: Vehicle,
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed.' })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - license plate already exists.',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateVehicleDto: UpdateVehicleDto,
  ): Promise<Vehicle> {
    return this.vehicleService.update(id, updateVehicleDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deactivate a vehicle (soft delete)',
    description:
      'Deactivates a vehicle instead of permanently deleting it. The vehicle will be hidden from normal operations but can be reactivated later.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'The vehicle has been successfully deactivated.',
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.vehicleService.remove(id);
  }

  @Patch(':id/activate')
  @ApiOperation({
    summary: 'Activate a vehicle',
    description:
      'Reactivates a previously deactivated vehicle, making it available for normal operations again.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'The vehicle has been successfully activated.',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  activate(@Param('id', ParseUUIDPipe) id: string): Promise<Vehicle> {
    return this.vehicleService.activate(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate a vehicle',
    description:
      'Deactivates a vehicle, removing it from normal operations while keeping the record.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'The vehicle has been successfully deactivated.',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  deactivate(@Param('id', ParseUUIDPipe) id: string): Promise<Vehicle> {
    return this.vehicleService.deactivate(id);
  }

  @Patch(':id/status/:status')
  @ApiOperation({
    summary: 'Update vehicle status',
    description:
      'Updates the status of a vehicle to active, inactive, or expired.',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The vehicle ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'status',
    enum: VehicleStatus,
    description: 'The new status for the vehicle',
    example: VehicleStatus.ACTIVE,
  })
  @ApiResponse({
    status: 200,
    description: 'The vehicle status has been successfully updated.',
    type: Vehicle,
  })
  @ApiResponse({ status: 404, description: 'Vehicle not found.' })
  @ApiResponse({ status: 400, description: 'Invalid status value.' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('status') status: VehicleStatus,
  ): Promise<Vehicle> {
    return this.vehicleService.updateStatus(id, status);
  }

  @Get('admin/test')
  @ApiOperation({
    summary: 'Test endpoint for vehicle module',
    description:
      'A simple test endpoint to verify the vehicle module is working correctly.',
  })
  @ApiResponse({
    status: 200,
    description: 'Vehicle module is working correctly.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Vehicle module is working!' },
        timestamp: { type: 'string', example: '2024-03-20T10:00:00.000Z' },
        module: { type: 'string', example: 'vehicle' },
      },
    },
  })
  test() {
    return {
      message: 'Vehicle module is working!',
      timestamp: new Date().toISOString(),
      module: 'vehicle',
    };
  }
}
