import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';

export class UploadFleetImageDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description:
      'The image file to upload for the fleet. Supported formats: JPEG, PNG, WebP. Maximum file size: 10MB. The image will be automatically processed and resized to multiple formats (thumbnail: 150px, small: 300px, medium: 600px, large: 1200px) for optimal display across different contexts.',
    example: 'fleet-photo.jpg',
    required: true,
  })
  file: Express.Multer.File;

  @ApiProperty({
    description:
      'Whether to generate WebP versions of the images for better compression and modern browser support. WebP format provides superior compression while maintaining image quality, resulting in faster loading times. Defaults to true.',
    default: true,
    required: false,
    example: true,
    type: 'boolean',
  })
  @IsOptional()
  @IsBoolean()
  generateWebP?: boolean = true;
}
