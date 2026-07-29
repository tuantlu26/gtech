import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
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
import { StreamService } from '../services/stream.service';
import { StreamResponseDto } from '../dto/stream-response.dto';
import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';

@ApiTags('Camera Streaming')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('devices/cameras')
export class StreamController {
  constructor(private readonly streamService: StreamService) {}

  @Post(':id/stream/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start RTSP to HLS streaming for a camera' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Stream started successfully',
    type: StreamResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async startStream(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<StreamResponseDto> {
    return this.streamService.startStream(cameraId);
  }

  @Delete(':id/stream/stop')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Stop streaming for a camera' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 204,
    description: 'Stream stopped successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Camera not found',
  })
  async stopStream(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<void> {
    await this.streamService.stopStream(cameraId);
  }

  @Delete(':id/stream/force-stop')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Force stop streaming for a camera (removes from map)',
  })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 204,
    description: 'Stream force stopped successfully',
  })
  async forceStopStream(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<void> {
    await this.streamService.forceStopStream(cameraId);
  }

  @Get(':id/stream/debug')
  @ApiOperation({ summary: 'Get debug information for a camera stream' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Debug information',
  })
  async getStreamDebug(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<any> {
    return this.streamService.getStreamDebug(cameraId);
  }

  @Get('streams/active')
  @ApiOperation({ summary: 'Get list of active streams' })
  @ApiResponse({
    status: 200,
    description: 'List of active stream IDs',
    schema: {
      type: 'object',
      properties: {
        activeStreams: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    },
  })
  async getActiveStreams(): Promise<{ activeStreams: string[] }> {
    return {
      activeStreams: this.streamService.getActiveStreamIds(),
    };
  }

  @Get(':id/stream/status')
  @ApiOperation({ summary: 'Get stream status for a camera' })
  @ApiParam({ name: 'id', description: 'Camera ID' })
  @ApiResponse({
    status: 200,
    description: 'Stream status',
    schema: {
      type: 'object',
      properties: {
        cameraId: { type: 'string' },
        isActive: { type: 'boolean' },
      },
    },
  })
  async getStreamStatus(
    @Param('id', ParseUUIDPipe) cameraId: string,
  ): Promise<{ cameraId: string; isActive: boolean }> {
    return {
      cameraId,
      isActive: this.streamService.isStreamActive(cameraId),
    };
  }

  @Delete('streams/stop-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Stop all active streams' })
  @ApiResponse({
    status: 204,
    description: 'All streams stopped successfully',
  })
  async stopAllStreams(): Promise<void> {
    await this.streamService.stopAllStreams();
  }
}
