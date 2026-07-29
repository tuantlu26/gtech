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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LaneService } from './lane.service';
import { CreateLaneDto } from './dto/create-lane.dto';
import { UpdateLaneDto } from './dto/update-lane.dto';
import { LaneQueryDto } from './dto/lane-query.dto';
import { Lane } from './entities/lane.entity';
import { Auth } from '../auth/decorators/auth.decorator';

@ApiTags('lanes')
@ApiBearerAuth()
@Auth()
@Controller('lanes')
export class LaneController {
  constructor(private readonly laneService: LaneService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new lane' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Lane created successfully',
    type: Lane,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Lane with this code already exists',
  })
  async createLane(@Body() createLaneDto: CreateLaneDto): Promise<Lane> {
    return this.laneService.createLane(createLaneDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all lanes with pagination and filters' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lanes retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        lanes: {
          type: 'array',
          items: { $ref: '#/components/schemas/Lane' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  async findAllLanes(@Query() queryDto: LaneQueryDto): Promise<{
    lanes: Lane[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return this.laneService.findAllLanes(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a lane by ID' })
  @ApiParam({ name: 'id', description: 'Lane ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lane retrieved successfully',
    type: Lane,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lane not found',
  })
  async findLaneById(@Param('id') id: string): Promise<Lane> {
    return this.laneService.findLaneById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a lane' })
  @ApiParam({ name: 'id', description: 'Lane ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lane updated successfully',
    type: Lane,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lane not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Lane with this code already exists',
  })
  async updateLane(
    @Param('id') id: string,
    @Body() updateLaneDto: UpdateLaneDto,
  ): Promise<Lane> {
    return this.laneService.updateLane(id, updateLaneDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a lane' })
  @ApiParam({ name: 'id', description: 'Lane ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Lane deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lane not found',
  })
  async deleteLane(@Param('id') id: string): Promise<void> {
    return this.laneService.deleteLane(id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle lane active status' })
  @ApiParam({ name: 'id', description: 'Lane ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lane status toggled successfully',
    type: Lane,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lane not found',
  })
  async toggleLaneStatus(@Param('id') id: string): Promise<Lane> {
    return this.laneService.toggleLaneStatus(id);
  }

  @Get('admin/test')
  @ApiOperation({ summary: 'Test endpoint for lane service' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lane service is working',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        timestamp: { type: 'string' },
      },
    },
  })
  async testLaneService(): Promise<{ message: string; timestamp: string }> {
    return {
      message: 'Lane service is working',
      timestamp: new Date().toISOString(),
    };
  }
}
