import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

export interface MinioConfig {
  endpoint: string;
  publicEndpoint: string;
  port: number;
  accessKey: string;
  secretKey: string;
  useSSL: boolean;
  bucketName: string;
}

@Injectable()
export class MinioConfigService implements OnModuleInit {
  private readonly logger = new Logger(MinioConfigService.name);
  private client: Minio.Client;
  private readonly config: MinioConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      endpoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      publicEndpoint: this.configService.get<string>(
        'MINIO_PUBLIC_ENDPOINT',
        'localhost',
      ),
      port: parseInt(this.configService.get<string>('MINIO_PORT', '9000'), 10),
      accessKey: this.configService.get<string>(
        'MINIO_ACCESS_KEY',
        'minioadmin',
      ),
      secretKey: this.configService.get<string>(
        'MINIO_SECRET_KEY',
        'minioadmin',
      ),
      useSSL:
        this.configService.get<string>('MINIO_USE_SSL', 'false') === 'true',
      bucketName: this.configService.get<string>(
        'MINIO_BUCKET_NAME',
        'fleet-storage',
      ),
    };

    this.client = new Minio.Client({
      endPoint: this.config.endpoint,
      port: this.config.port,
      useSSL: this.config.useSSL,
      accessKey: this.config.accessKey,
      secretKey: this.config.secretKey,
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureBucketExists();
      this.logger.log('✅ MinIO configuration initialized successfully');
    } catch (error) {
      this.logger.error(
        '❌ Failed to initialize MinIO configuration:',
        error.message,
      );
      throw error;
    }
  }

  /**
   * Get the MinIO client instance
   */
  getClient(): Minio.Client {
    return this.client;
  }

  /**
   * Get the configuration
   */
  getConfig(): MinioConfig {
    return this.config;
  }

  /**
   * Ensure the default bucket exists
   */
  private async ensureBucketExists(): Promise<void> {
    try {
      const bucketExists = await this.client.bucketExists(
        this.config.bucketName,
      );

      if (!bucketExists) {
        await this.client.makeBucket(this.config.bucketName, 'us-east-1');
        this.logger.log(`📦 Created bucket: ${this.config.bucketName}`);

        // Set bucket policy to allow public read access for all files
        const bucketPolicy = {
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: { AWS: ['*'] },
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${this.config.bucketName}/*`],
            },
          ],
        };

        await this.client.setBucketPolicy(
          this.config.bucketName,
          JSON.stringify(bucketPolicy),
        );
        this.logger.log(
          `🔒 Set public read policy for bucket: ${this.config.bucketName}`,
        );
      } else {
        this.logger.log(`📦 Bucket already exists: ${this.config.bucketName}`);
      }
    } catch (error) {
      this.logger.error(
        `Error managing bucket ${this.config.bucketName}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Generate a presigned URL for public access
   */
  async getPresignedUrl(
    objectName: string,
    expiry: number = 24 * 60 * 60,
  ): Promise<string> {
    try {
      return await this.client.presignedGetObject(
        this.config.bucketName,
        objectName,
        expiry,
      );
    } catch (error) {
      this.logger.error(
        `Error generating presigned URL for ${objectName}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Get public URL for an object (works only if bucket policy allows public access)
   */
  getPublicUrl(objectName: string): string {
    // const protocol = this.config.useSSL ? 'https' : 'http';
    // const port = this.config.useSSL
    //   ? this.config.port === 443
    //     ? ''
    //     : `:${this.config.port}`
    //   : this.config.port === 80
    //     ? ''
    //     : `:${this.config.port}`;

    return `${this.config.publicEndpoint}/${this.config.bucketName}/${objectName}`;
  }
}
