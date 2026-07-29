import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bus } from './entities/bus.entity';
import { FileService, UploadedImage } from '../shared/services/file.service';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BusImageSeederService {
  private readonly logger = new Logger(BusImageSeederService.name);

  constructor(
    @InjectRepository(Bus)
    private readonly busRepository: Repository<Bus>,
    private readonly fileService: FileService,
  ) {}

  /**
   * Download Hyundai bus images from various sources
   */
  async downloadHyundaiBusImages(): Promise<string[]> {
    this.logger.log('🖼️  Downloading Hyundai bus images...');

    const imageUrls = [
      // High-quality bus images from Unsplash - these are free to use
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1605379399642-870262d3d051?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1570125909517-53cb21c89ff2?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1555899434-94d1617aa2cc?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1582845512070-3c72e77ba064?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1561109497-e4be69d3f4c5?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&auto=format&fit=crop&q=80&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGJ1c3xlbnwwfHwwfHx8MA%3D%3D',
      'https://images.unsplash.com/photo-1570125909517-53cb21c89ff2?w=1200&auto=format&fit=crop&q=80&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fGJ1c3xlbnwwfHwwfHx8MA%3D%3D',
      'https://images.unsplash.com/photo-1597223557154-721c1cecc4b0?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&auto=format&fit=crop&q=80&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YnVzfGVufDB8fDB8fHww',
      'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1508100584942-6d4ed5c2b2bc?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&auto=format&fit=crop&q=80',
    ];

    const tempDir = path.join(process.cwd(), 'temp-bus-images');

    // Create temp directory if it doesn't exist
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const downloadedFiles: string[] = [];

    for (let i = 0; i < Math.min(20, imageUrls.length); i++) {
      try {
        this.logger.log(`Downloading image ${i + 1}/20...`);

        const response = await fetch(imageUrls[i]);
        if (!response.ok) {
          this.logger.warn(
            `Failed to download image ${i + 1}: ${response.statusText}`,
          );
          continue;
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const fileName = `hyundai-bus-${i + 1}-${uuidv4()}.jpg`;
        const filePath = path.join(tempDir, fileName);

        fs.writeFileSync(filePath, buffer);
        downloadedFiles.push(filePath);

        this.logger.log(`✅ Downloaded image ${i + 1}: ${fileName}`);

        // Add delay to be respectful to the image source
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        this.logger.error(`Error downloading image ${i + 1}:`, error.message);
      }
    }

    this.logger.log(
      `📁 Downloaded ${downloadedFiles.length} images to ${tempDir}`,
    );
    return downloadedFiles;
  }

  /**
   * Upload downloaded images using FileService and get UploadedImage objects
   */
  async processDownloadedImages(
    imagePaths: string[],
  ): Promise<UploadedImage[]> {
    this.logger.log('⚙️  Processing downloaded images...');

    const uploadedImages: UploadedImage[] = [];

    for (const imagePath of imagePaths) {
      try {
        const fileName = path.basename(imagePath);
        const fileBuffer = fs.readFileSync(imagePath);

        // Create a mock file object
        const mockFile: any = {
          fieldname: 'file',
          originalname: fileName,
          encoding: '7bit',
          mimetype: 'image/jpeg',
          buffer: fileBuffer,
          size: fileBuffer.length,
          destination: '',
          filename: fileName,
          path: imagePath,
          stream: undefined,
        };

        const uploadedImage = await this.fileService.uploadImage(
          mockFile,
          'bus-seeds',
          { generateWebP: true },
        );

        uploadedImages.push(uploadedImage);
        this.logger.log(`✅ Processed ${fileName}`);
      } catch (error) {
        this.logger.error(`Error processing ${imagePath}:`, error.message);
      }
    }

    this.logger.log(
      `🎯 Successfully processed ${uploadedImages.length} images`,
    );
    return uploadedImages;
  }

  /**
   * Update all buses with random images from the uploaded set
   */
  async updateAllBusImages(uploadedImages: UploadedImage[]): Promise<void> {
    this.logger.log('🚐 Updating all bus images...');

    if (uploadedImages.length === 0) {
      this.logger.warn('No uploaded images available to assign to buses');
      return;
    }

    const buses = await this.busRepository.find();
    this.logger.log(`Found ${buses.length} buses to update`);

    let updatedCount = 0;

    for (const bus of buses) {
      try {
        // Randomly select 1-3 images for each bus
        const numImages = Math.floor(Math.random() * 3) + 1; // 1 to 3 images
        const selectedImages: UploadedImage[] = [];

        for (let i = 0; i < numImages; i++) {
          const randomImage =
            uploadedImages[Math.floor(Math.random() * uploadedImages.length)];

          // Create a copy of the image with a new ID to avoid conflicts
          const imageCopy: UploadedImage = {
            ...randomImage,
            id: uuidv4(),
            originalName: `${bus.brand}-${bus.model}-${i + 1}.jpg`,
            uploadedAt: new Date(),
          };

          selectedImages.push(imageCopy);
        }

        await this.busRepository.update(bus.id, { images: selectedImages });
        updatedCount++;

        this.logger.log(
          `✅ Updated bus ${bus.license_plate} with ${selectedImages.length} images`,
        );
      } catch (error) {
        this.logger.error(
          `Error updating bus ${bus.license_plate}:`,
          error.message,
        );
      }
    }

    this.logger.log(
      `🎉 Successfully updated ${updatedCount} buses with images`,
    );
  }

  /**
   * Clean up temporary downloaded files
   */
  async cleanupTempFiles(imagePaths: string[]): Promise<void> {
    this.logger.log('🧹 Cleaning up temporary files...');

    for (const imagePath of imagePaths) {
      try {
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (error) {
        this.logger.error(`Error deleting ${imagePath}:`, error.message);
      }
    }

    // Remove temp directory if empty
    const tempDir = path.dirname(imagePaths[0]);
    try {
      if (fs.existsSync(tempDir)) {
        const files = fs.readdirSync(tempDir);
        if (files.length === 0) {
          fs.rmdirSync(tempDir);
          this.logger.log(`🗂️  Removed empty temp directory: ${tempDir}`);
        }
      }
    } catch (error) {
      this.logger.error(`Error removing temp directory:`, error.message);
    }
  }

  /**
   * Main method to download images and update all buses
   */
  async seedBusImagesFromWeb(): Promise<{
    downloadedCount: number;
    processedCount: number;
    updatedBusesCount: number;
  }> {
    this.logger.log('🚀 Starting bus image seeding process...');

    try {
      // Step 1: Download images
      const downloadedPaths = await this.downloadHyundaiBusImages();

      if (downloadedPaths.length === 0) {
        throw new Error('No images were downloaded successfully');
      }

      // Step 2: Process images through FileService
      const uploadedImages =
        await this.processDownloadedImages(downloadedPaths);

      if (uploadedImages.length === 0) {
        throw new Error('No images were processed successfully');
      }

      // Step 3: Update all buses with random images
      await this.updateAllBusImages(uploadedImages);

      // Step 4: Cleanup temporary files
      await this.cleanupTempFiles(downloadedPaths);

      const result = {
        downloadedCount: downloadedPaths.length,
        processedCount: uploadedImages.length,
        updatedBusesCount: await this.busRepository.count(),
      };

      this.logger.log('🎉 Bus image seeding completed successfully!');
      this.logger.log(`📊 Results: ${JSON.stringify(result, null, 2)}`);

      return result;
    } catch (error) {
      this.logger.error('❌ Bus image seeding failed:', error.message);
      throw error;
    }
  }
}
