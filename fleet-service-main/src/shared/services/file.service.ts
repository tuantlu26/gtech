import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { MinioConfigService } from '../config/minio.config';
import * as sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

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

  constructor(private readonly minioConfig: MinioConfigService) {}

  /**
   * Upload and process an image with multiple sizes
   */
  async uploadImage(
    file: Express.Multer.File,
    folder: string = 'images',
    options: ImageProcessingOptions = {},
  ): Promise<UploadedImage> {
    try {
      this.validateImageFile(file);

      const imageId = uuidv4();
      const timestamp = Date.now();
      const fileExtension = path.extname(file.originalname).toLowerCase();

      // Default size options
      const sizeOptions = {
        thumbnail: 150,
        small: 300,
        medium: 600,
        large: 1200,
        ...options.sizes,
      };

      const sizes: ImageSizes = {
        thumbnail: '',
        small: '',
        medium: '',
        large: '',
        original: '',
      };

      const minioClient = this.minioConfig.getClient();
      const bucketName = this.minioConfig.getConfig().bucketName;

      // Process and upload different sizes
      const uploadPromises: Promise<any>[] = [];

      // Original image
      const originalKey = `${folder}/${imageId}/original_${timestamp}${fileExtension}`;
      uploadPromises.push(
        minioClient.putObject(bucketName, originalKey, file.buffer, file.size, {
          'Content-Type': file.mimetype,
          'Cache-Control': 'max-age=31536000',
        }),
      );
      sizes.original = this.minioConfig.getPublicUrl(originalKey);

      // Process different sizes
      for (const [sizeKey, width] of Object.entries(sizeOptions)) {
        const processedBuffer = await sharp(file.buffer)
          .resize(width, width, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 85 })
          .toBuffer();

        const processedKey = `${folder}/${imageId}/${sizeKey}_${timestamp}.jpg`;

        uploadPromises.push(
          minioClient.putObject(
            bucketName,
            processedKey,
            processedBuffer,
            processedBuffer.length,
            {
              'Content-Type': 'image/jpeg',
              'Cache-Control': 'max-age=31536000',
            },
          ),
        );

        sizes[sizeKey as keyof ImageSizes] =
          this.minioConfig.getPublicUrl(processedKey);

        // Generate WebP version if requested
        if (options.generateWebP) {
          const webpBuffer = await sharp(file.buffer)
            .resize(width, width, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 85 })
            .toBuffer();

          const webpKey = `${folder}/${imageId}/${sizeKey}_${timestamp}.webp`;

          uploadPromises.push(
            minioClient.putObject(
              bucketName,
              webpKey,
              webpBuffer,
              webpBuffer.length,
              {
                'Content-Type': 'image/webp',
                'Cache-Control': 'max-age=31536000',
              },
            ),
          );
        }
      }

      // Wait for all uploads to complete
      await Promise.all(uploadPromises);

      const uploadedImage: UploadedImage = {
        id: imageId,
        originalName: file.originalname,
        sizes,
        uploadedAt: new Date(),
      };

      this.logger.log(
        `✅ Successfully uploaded image ${imageId} with ${Object.keys(sizeOptions).length} sizes`,
      );

      return uploadedImage;
    } catch (error) {
      this.logger.error(`❌ Failed to upload image: ${error.message}`);
      throw new BadRequestException(`Failed to upload image: ${error.message}`);
    }
  }

  /**
   * Delete an uploaded image and all its sizes
   */
  async deleteImage(uploadedImage: UploadedImage): Promise<void> {
    try {
      const minioClient = this.minioConfig.getClient();
      const bucketName = this.minioConfig.getConfig().bucketName;

      // Extract object keys from URLs and delete them
      const deletePromises: Promise<any>[] = [];

      for (const [sizeKey, url] of Object.entries(uploadedImage.sizes)) {
        if (url) {
          // Extract object key from URL
          const urlParts = url.split('/');
          const objectKey = urlParts.slice(-3).join('/'); // folder/imageId/filename

          deletePromises.push(
            minioClient.removeObject(bucketName, objectKey).catch((error) => {
              this.logger.warn(
                `⚠️ Failed to delete ${sizeKey} image: ${error.message}`,
              );
            }),
          );

          // Also try to delete WebP version if it exists
          if (objectKey.endsWith('.jpg')) {
            const webpKey = objectKey.replace('.jpg', '.webp');
            deletePromises.push(
              minioClient.removeObject(bucketName, webpKey).catch((error) => {
                this.logger.warn(
                  `⚠️ Failed to delete WebP version: ${error.message}`,
                );
              }),
            );
          }
        }
      }

      await Promise.all(deletePromises);
      this.logger.log(`✅ Successfully deleted image ${uploadedImage.id}`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to delete image ${uploadedImage.id}: ${error.message}`,
      );
      throw new BadRequestException(`Failed to delete image: ${error.message}`);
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
      throw new BadRequestException(
        'Invalid file type. Only JPEG, PNG, and WebP are allowed.',
      );
    }

    if (file.size > maxSize) {
      throw new BadRequestException(
        'File size too large. Maximum size is 10MB.',
      );
    }

    return true;
  }

  /**
   * Get file information from MinIO
   */
  async getFileInfo(objectKey: string): Promise<any> {
    try {
      const minioClient = this.minioConfig.getClient();
      const bucketName = this.minioConfig.getConfig().bucketName;

      return await minioClient.statObject(bucketName, objectKey);
    } catch (error) {
      this.logger.error(
        `❌ Failed to get file info for ${objectKey}: ${error.message}`,
      );
      throw new BadRequestException(`File not found: ${objectKey}`);
    }
  }

  /**
   * Generate a presigned URL for temporary access
   */
  async generatePresignedUrl(
    objectKey: string,
    expiry: number = 3600,
  ): Promise<string> {
    try {
      return await this.minioConfig.getPresignedUrl(objectKey, expiry);
    } catch (error) {
      this.logger.error(
        `❌ Failed to generate presigned URL: ${error.message}`,
      );
      throw new BadRequestException(
        `Failed to generate presigned URL: ${error.message}`,
      );
    }
  }
}
