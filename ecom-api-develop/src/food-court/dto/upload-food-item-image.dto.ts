import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsBoolean } from 'class-validator';

export class UploadFoodItemImageDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'The image file to upload (JPEG, PNG, WebP)',
  })
  file: Express.Multer.File;

  @ApiProperty({
    description: 'Whether to generate WebP versions of the images',
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  generateWebP?: boolean = true;
}
