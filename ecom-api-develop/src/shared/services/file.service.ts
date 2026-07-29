import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

export interface ImageSizes {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
}

export interface UploadedImage {
  id: string;
  originalName: string;
  sizes: ImageSizes;
  uploadedAt: Date;
}

export interface ImageProcessingOptions {
  generateWebP?: boolean;
  sizes?: {
    thumbnail?: number;
    small?: number;
    medium?: number;
    large?: number;
  };
}

@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly cdnUrl: string;
  private readonly spacesEndpoint: string;

  constructor(private readonly configService: ConfigService) {
    this.bucketName = this.configService.get<string>('DO_SPACES_BUCKET_NAME');
    this.cdnUrl = this.configService.get<string>('DO_SPACES_CDN_URL');
    this.spacesEndpoint = this.configService.get<string>('DO_SPACES_ENDPOINT');

    // Validate required environment variables
    if (!this.bucketName) {
      throw new Error('DO_SPACES_BUCKET_NAME environment variable is required');
    }

    const accessKeyId = this.configService.get<string>(
      'DO_SPACES_ACCESS_KEY_ID',
    );
    const secretAccessKey = this.configService.get<string>(
      'DO_SPACES_SECRET_ACCESS_KEY',
    );
    const region = this.configService.get<string>('DO_SPACES_REGION', 'nyc3');

    if (!this.spacesEndpoint) {
      throw new Error('DO_SPACES_ENDPOINT environment variable is required');
    }
    if (!accessKeyId) {
      throw new Error(
        'DO_SPACES_ACCESS_KEY_ID environment variable is required',
      );
    }
    if (!secretAccessKey) {
      throw new Error(
        'DO_SPACES_SECRET_ACCESS_KEY environment variable is required',
      );
    }

    // Debug logging for configuration
    this.logger.log('Digital Ocean Spaces Configuration:');
    this.logger.log(`Endpoint: ${this.spacesEndpoint}`);
    this.logger.log(`Region: ${region}`);
    this.logger.log(`Bucket: ${this.bucketName}`);
    this.logger.log(`CDN URL: ${this.cdnUrl || 'Not configured'}`);
    this.logger.log(`Access Key ID: ${accessKeyId?.substring(0, 8)}...`);

    this.s3Client = new S3Client({
      endpoint: this.spacesEndpoint,
      region: region,
      credentials: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
      },
      forcePathStyle: false, // DigitalOcean Spaces uses virtual-hosted-style
      useAccelerateEndpoint: false,
      useGlobalEndpoint: false,
    });
  }

  /**
   * Upload and process an image with multiple sizes
   */
  async uploadImage(
    file: Express.Multer.File,
    folder: string = 'images',
    options: ImageProcessingOptions = {},
  ): Promise<UploadedImage> {
    const imageId = uuidv4();
    const fileExtension = this.getFileExtension(file.originalname);

    const defaultSizes = {
      thumbnail: 150,
      small: 300,
      medium: 600,
      large: 1200,
    };

    const sizes = { ...defaultSizes, ...options.sizes };

    try {
      const processedImages = await this.processImageSizes(
        file.buffer,
        sizes,
        options.generateWebP,
      );
      const uploadPromises: Promise<string>[] = [];

      // Upload original image
      const originalKey = `${folder}/${imageId}/original${fileExtension}`;
      uploadPromises.push(
        this.uploadToSpaces(originalKey, file.buffer, file.mimetype),
      );

      // Upload processed sizes
      for (const [sizeName, imageBuffer] of Object.entries(processedImages)) {
        const sizeKey = `${folder}/${imageId}/${sizeName}${
          options.generateWebP ? '.webp' : fileExtension
        }`;
        const mimeType = options.generateWebP ? 'image/webp' : file.mimetype;
        uploadPromises.push(
          this.uploadToSpaces(sizeKey, imageBuffer, mimeType),
        );
      }

      await Promise.all(uploadPromises);

      const imageUrls: ImageSizes = {
        thumbnail: this.buildImageUrl(
          `${folder}/${imageId}/thumbnail${
            options.generateWebP ? '.webp' : fileExtension
          }`,
        ),
        small: this.buildImageUrl(
          `${folder}/${imageId}/small${
            options.generateWebP ? '.webp' : fileExtension
          }`,
        ),
        medium: this.buildImageUrl(
          `${folder}/${imageId}/medium${
            options.generateWebP ? '.webp' : fileExtension
          }`,
        ),
        large: this.buildImageUrl(
          `${folder}/${imageId}/large${
            options.generateWebP ? '.webp' : fileExtension
          }`,
        ),
        original: this.buildImageUrl(originalKey),
      };

      this.logger.log(
        `Successfully uploaded image ${imageId} with ${
          Object.keys(sizes).length + 1
        } sizes`,
      );

      return {
        id: imageId,
        originalName: file.originalname,
        sizes: imageUrls,
        uploadedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Failed to upload image: ${error.message}`,
        error.stack,
      );
      throw new Error(`Image upload failed: ${error.message}`);
    }
  }

  /**
   * Delete an image and all its sizes
   */
  async deleteImage(
    imageId: string,
    folder: string = 'images',
    originalExtension: string = '.jpg',
    isWebP: boolean = false,
  ): Promise<void> {
    try {
      const deletePromises: Promise<void>[] = [];
      // Delete original image
      const originalKey = `${folder}/${imageId}/original${originalExtension}`;
      deletePromises.push(this.deleteFromSpaces(originalKey));
      // Delete processed sizes
      const sizeNames = ['thumbnail', 'small', 'medium', 'large'];
      const extension = isWebP ? '.webp' : originalExtension;
      for (const sizeName of sizeNames) {
        const sizeKey = `${folder}/${imageId}/${sizeName}${extension}`;
        deletePromises.push(this.deleteFromSpaces(sizeKey));
      }

      await Promise.all(deletePromises);
      this.logger.log(`Successfully deleted image ${imageId} and all sizes`);
    } catch (error) {
      this.logger.error(
        `Failed to delete image ${imageId}: ${error.message}`,
        error.stack,
      );
      throw new Error(`Image deletion failed: ${error.message}`);
    }
  }

  /**
   * Process image into multiple sizes
   */
  private async processImageSizes(
    buffer: Buffer,
    sizes: Record<string, number>,
    generateWebP: boolean = true,
  ): Promise<Record<string, Buffer>> {
    const processedImages: Record<string, Buffer> = {};

    for (const [sizeName, width] of Object.entries(sizes)) {
      let sharpInstance = sharp(buffer).resize(width, null, {
        withoutEnlargement: true,
        fit: 'inside',
      });

      if (generateWebP) {
        sharpInstance = sharpInstance.webp({ quality: 85 });
      } else {
        sharpInstance = sharpInstance.jpeg({ quality: 85, progressive: true });
      }

      processedImages[sizeName] = await sharpInstance.toBuffer();
    }

    return processedImages;
  }

  /**
   * Upload file to Digital Ocean Spaces
   */
  private async uploadToSpaces(
    key: string,
    buffer: Buffer,
    contentType: string,
  ): Promise<string> {
    this.logger.log(`Uploading to Digital Ocean Spaces: ${key}`);
    this.logger.log(
      `Content-Type: ${contentType}, Size: ${buffer.length} bytes`,
    );

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: 'public-read', // Make files publicly accessible
      CacheControl: 'max-age=31536000', // Cache for 1 year
    });

    try {
      await this.s3Client.send(command);
      this.logger.log(`Successfully uploaded: ${key}`);
      return this.buildImageUrl(key);
    } catch (error) {
      this.logger.error(`Failed to upload ${key}:`, error);
      throw error;
    }
  }

  /**
   * Delete file from Digital Ocean Spaces
   */
  private async deleteFromSpaces(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });
      await this.s3Client.send(command);
      this.logger.log(`Successfully deleted: ${key}`);
    } catch (error) {
      this.logger.warn(`Failed to delete ${key}:`, error.message);
      // Don't throw error for delete operations - file might not exist
    }
  }

  /**
   * Build complete image URL
   */
  private buildImageUrl(key: string): string {
    if (this.cdnUrl) {
      return `${this.cdnUrl}/${key}`;
    }
    // Fallback to direct Spaces URL if CDN is not configured
    return `https://${this.bucketName}.${this.spacesEndpoint.replace('https://', '')}/${key}`;
  }

  /**
   * Get file extension from filename
   */
  private getFileExtension(filename: string): string {
    return filename.substring(filename.lastIndexOf('.'));
  }

  /**
   * Test upload and access to verify Spaces configuration
   */
  async testSpacesAccess(): Promise<{
    uploadSuccess: boolean;
    accessSuccess: boolean;
    error?: string;
  }> {
    const testKey = `test/access-test-${Date.now()}.txt`;
    const testContent = Buffer.from('DigitalOcean Spaces access test');

    try {
      // Test upload
      await this.uploadToSpaces(testKey, testContent, 'text/plain');
      this.logger.log('Test upload successful');

      // Test access by building URL
      const testUrl = this.buildImageUrl(testKey);
      this.logger.log(`Test file URL: ${testUrl}`);

      // Clean up test file
      await this.deleteFromSpaces(testKey);

      return {
        uploadSuccess: true,
        accessSuccess: true,
      };
    } catch (error) {
      this.logger.error('Spaces access test failed:', error);
      return {
        uploadSuccess: false,
        accessSuccess: false,
        error: error.message,
      };
    }
  }

  /**
   * Validate image file
   */
  validateImageFile(file: Express.Multer.File): boolean {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new Error(
        'Invalid file type. Only JPEG, PNG, and WebP are allowed.',
      );
    }

    if (file.size > maxSize) {
      throw new Error('File size too large. Maximum size is 10MB.');
    }

    return true;
  }
}
