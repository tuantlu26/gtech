import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { spawn, ChildProcess } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Camera } from '../entities/camera.entity';
import { StreamResponseDto } from '../dto/stream-response.dto';

@Injectable()
export class StreamService {
  private readonly logger = new Logger(StreamService.name);
  private readonly activeStreams = new Map<string, ChildProcess>();
  private readonly hlsBasePath = join(process.cwd(), 'public', 'hls');

  constructor(
    @InjectRepository(Camera)
    private readonly cameraRepository: Repository<Camera>,
  ) {
    this.ensureHlsDirectoryExists();
  }

  private ensureHlsDirectoryExists(): void {
    if (!existsSync(this.hlsBasePath)) {
      mkdirSync(this.hlsBasePath, { recursive: true });
      this.logger.log(`Created HLS directory: ${this.hlsBasePath}`);
    }
  }

  async startStream(cameraId: string): Promise<StreamResponseDto> {
    this.logger.log(`Starting stream for camera ${cameraId}`);

    const camera = await this.cameraRepository.findOne({
      where: { id: cameraId, is_active: true },
    });

    if (!camera) {
      throw new NotFoundException(`Camera with ID ${cameraId} not found`);
    }

    // Check if process is actually running, not just in our map
    if (this.activeStreams.has(cameraId)) {
      const process = this.activeStreams.get(cameraId);
      if (process && !process.killed && process.pid) {
        this.logger.log(
          `Stream for camera ${cameraId} already running (PID: ${process.pid})`,
        );
        return this.getStreamResponse(camera);
      } else {
        this.logger.log(
          `Stream for camera ${cameraId} was in map but process died, removing and restarting`,
        );
        this.activeStreams.delete(cameraId);
        await this.updateCameraStreamingStatus(cameraId, false);
      }
    }

    const rtspUrl = camera.getRtspUrl();
    const outputDir = join(this.hlsBasePath, cameraId);
    const outputFile = join(outputDir, 'index.m3u8');

    this.logger.log(`Creating output directory: ${outputDir}`);
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
      this.logger.log(`Created directory: ${outputDir}`);
    }

    this.logger.log(`Spawning FFmpeg process for camera ${cameraId}`);
    const ffmpegProcess = this.spawnFfmpegProcess(rtspUrl, outputFile);

    // Set a timeout to kill hanging processes
    const connectionTimeout = setTimeout(() => {
      if (ffmpegProcess && !ffmpegProcess.killed) {
        this.logger.error(
          `FFmpeg process for camera ${cameraId} timed out - killing process`,
        );
        ffmpegProcess.kill('SIGKILL');
        this.activeStreams.delete(cameraId);
        this.updateCameraStreamingStatus(cameraId, false);
      }
    }, 30000); // 30 second timeout

    // Add error handling for the FFmpeg process
    ffmpegProcess.on('error', (error) => {
      clearTimeout(connectionTimeout);
      this.logger.error(
        `FFmpeg process error for camera ${cameraId}: ${error.message}`,
      );
      this.activeStreams.delete(cameraId);
      this.updateCameraStreamingStatus(cameraId, false);
    });

    ffmpegProcess.on('exit', (code) => {
      clearTimeout(connectionTimeout);
      this.logger.log(
        `FFmpeg process for camera ${cameraId} exited with code ${code}`,
      );
      this.activeStreams.delete(cameraId);
      this.updateCameraStreamingStatus(cameraId, false);
    });

    this.activeStreams.set(cameraId, ffmpegProcess);

    await this.updateCameraStreamingStatus(cameraId, true);

    this.logger.log(`Successfully started stream for camera ${cameraId}`);
    return this.getStreamResponse(camera);
  }

  async stopStream(cameraId: string): Promise<void> {
    const ffmpegProcess = this.activeStreams.get(cameraId);
    if (ffmpegProcess) {
      ffmpegProcess.kill('SIGTERM');
      this.activeStreams.delete(cameraId);
      await this.updateCameraStreamingStatus(cameraId, false);
      this.logger.log(`Stopped stream for camera ${cameraId}`);
    }
  }

  async forceStopStream(cameraId: string): Promise<void> {
    const ffmpegProcess = this.activeStreams.get(cameraId);
    if (ffmpegProcess) {
      ffmpegProcess.kill('SIGKILL');
      this.logger.log(`Force killed FFmpeg process for camera ${cameraId}`);
    }
    this.activeStreams.delete(cameraId);
    await this.updateCameraStreamingStatus(cameraId, false);
    this.logger.log(`Force stopped stream for camera ${cameraId}`);
  }

  async getStreamDebug(cameraId: string): Promise<any> {
    const camera = await this.cameraRepository.findOne({
      where: { id: cameraId },
    });

    if (!camera) {
      throw new NotFoundException(`Camera with ID ${cameraId} not found`);
    }

    const process = this.activeStreams.get(cameraId);
    const outputDir = join(this.hlsBasePath, cameraId);
    const outputFile = join(outputDir, 'index.m3u8');

    return {
      cameraId,
      camera: {
        name: camera.name,
        ip: camera.ip,
        port: camera.port,
        rtspUrl: camera.getRtspUrl(),
        isActive: camera.is_active,
        isStreaming: camera.is_streaming,
      },
      process: {
        exists: !!process,
        pid: process?.pid,
        killed: process?.killed,
        exitCode: process?.exitCode,
      },
      files: {
        outputDir,
        outputFile,
        outputDirExists: existsSync(outputDir),
        outputFileExists: existsSync(outputFile),
      },
      hlsBasePath: this.hlsBasePath,
      hlsBasePathExists: existsSync(this.hlsBasePath),
    };
  }

  async stopAllStreams(): Promise<void> {
    const promises = Array.from(this.activeStreams.keys()).map((cameraId) =>
      this.stopStream(cameraId),
    );
    await Promise.all(promises);
  }

  getActiveStreamIds(): string[] {
    return Array.from(this.activeStreams.keys());
  }

  isStreamActive(cameraId: string): boolean {
    return this.activeStreams.has(cameraId);
  }

  private spawnFfmpegProcess(
    rtspUrl: string,
    outputFile: string,
  ): ChildProcess {
    const ffmpegArgs = [
      // RTSP connection options to prevent hanging
      '-rtsp_transport',
      'tcp',
      '-rtsp_flags',
      'prefer_tcp',
      '-timeout',
      '10000000', // 10 seconds in microseconds
      '-analyzeduration',
      '1000000',
      '-probesize',
      '1000000',
      '-i',
      rtspUrl,
      '-c:v',
      'libx264',
      '-c:a',
      'aac',
      '-f',
      'hls',
      '-hls_time',
      '10',
      '-hls_list_size',
      '3',
      '-hls_flags',
      'delete_segments',
      '-hls_allow_cache',
      '0',
      '-y',
      outputFile,
    ];

    this.logger.log(`Starting FFmpeg with args: ${ffmpegArgs.join(' ')}`);
    this.logger.log(`RTSP URL: ${rtspUrl}`);
    this.logger.log(`Output file: ${outputFile}`);

    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs);

    ffmpegProcess.stdout.on('data', (data) => {
      this.logger.log(`FFmpeg stdout: ${data.toString()}`);
    });

    ffmpegProcess.stderr.on('data', (data) => {
      this.logger.log(`FFmpeg stderr: ${data.toString()}`);
    });

    ffmpegProcess.on('close', (code) => {
      this.logger.log(`FFmpeg process exited with code ${code}`);
      if (code !== 0) {
        this.logger.error(`FFmpeg process failed with exit code ${code}`);
      }
    });

    ffmpegProcess.on('error', (error) => {
      this.logger.error(`FFmpeg process error: ${error.message}`);
      this.logger.error(`FFmpeg error stack: ${error.stack}`);
    });

    return ffmpegProcess;
  }

  private async updateCameraStreamingStatus(
    cameraId: string,
    isStreaming: boolean,
  ): Promise<void> {
    await this.cameraRepository.update(cameraId, { is_streaming: isStreaming });
  }

  private getStreamResponse(camera: Camera): StreamResponseDto {
    return {
      streamUrl: `/hls/${camera.id}/index.m3u8`,
      cameraId: camera.id,
      isActive: this.isStreamActive(camera.id),
      startTime: new Date(),
    };
  }
}
