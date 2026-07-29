# Bus Image Upload System

A comprehensive file upload system for bus images with responsive image generation and Digital Ocean Spaces integration.

## Features

- ✅ **Multiple Image Sizes**: Automatically generates thumbnail, small, medium, large, and original sizes
- ✅ **WebP Support**: Optional WebP conversion for better compression and modern browser support
- ✅ **Cloud Storage**: Integrated with Digital Ocean Spaces (S3-compatible)
- ✅ **JSONB Storage**: Image metadata stored as JSONB in PostgreSQL
- ✅ **Reusable Service**: FileService can be used across different modules
- ✅ **Image Management**: Upload, delete, reorder, and retrieve bus images
- ✅ **Validation**: File type and size validation
- ✅ **API Documentation**: Complete Swagger/OpenAPI documentation

## API Endpoints

### Upload Bus Image
```http
POST /v1/fleets/{fleetId}/buses/{busId}/images
Content-Type: multipart/form-data

Parameters:
- file: Image file (JPEG, PNG, WebP)
- generateWebP: boolean (optional, default: true)
```

### Get Bus Images
```http
GET /v1/fleets/{fleetId}/buses/{busId}/images
```

### Delete Specific Image
```http
DELETE /v1/fleets/{fleetId}/buses/{busId}/images/{imageId}
```

### Delete All Images
```http
DELETE /v1/fleets/{fleetId}/buses/{busId}/images
```

### Reorder Images
```http
PATCH /v1/fleets/{fleetId}/buses/{busId}/images/reorder
Content-Type: application/json

{
  "imageIds": ["uuid1", "uuid2", "uuid3"]
}
```

## Image Sizes Generated

| Size | Width | Description |
|------|-------|-------------|
| Thumbnail | 150px | Small preview images |
| Small | 300px | Mobile devices |
| Medium | 600px | Tablets and small screens |
| Large | 1200px | Desktop displays |
| Original | - | Unmodified uploaded image |

## File Structure

```
src/
├── shared/
│   ├── services/
│   │   └── file.service.ts          # Reusable file upload service
│   └── shared.module.ts             # Exports FileService
├── bus/
│   ├── dto/
│   │   ├── upload-bus-image.dto.ts  # Upload validation DTO
│   │   └── reorder-images.dto.ts    # Image reordering DTO
│   ├── entities/
│   │   └── bus.entity.ts            # Bus entity with images JSONB column
│   ├── bus.service.ts               # Bus service with image methods
│   ├── bus.controller.ts            # Image upload endpoints
│   └── bus.module.ts                # Imports SharedModule
```

## Usage Examples

### Using FileService in Other Modules

```typescript
import { Injectable } from '@nestjs/common';
import { FileService, ImageProcessingOptions } from '../shared/services/file.service';

@Injectable()
export class AnotherService {
  constructor(private readonly fileService: FileService) {}

  async uploadProfileImage(file: Express.Multer.File) {
    const options: ImageProcessingOptions = {
      generateWebP: true,
      sizes: {
        thumbnail: 100,
        small: 200,
        medium: 400,
        large: 800,
      },
    };

    return this.fileService.uploadImage(file, 'profiles', options);
  }
}
```

### Frontend Integration (React/Next.js)

```javascript
const uploadBusImage = async (fleetId, busId, file, generateWebP = true) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `/api/v1/fleets/${fleetId}/buses/${busId}/images?generateWebP=${generateWebP}`,
    {
      method: 'POST',
      body: formData,
    }
  );

  return response.json();
};
```

### Displaying Responsive Images

```html
<!-- Using different sizes for responsive display -->
<picture>
  <source media="(min-width: 1200px)" srcset="{{image.sizes.large}}">
  <source media="(min-width: 600px)" srcset="{{image.sizes.medium}}">
  <source media="(min-width: 300px)" srcset="{{image.sizes.small}}">
  <img src="{{image.sizes.thumbnail}}" alt="Bus image">
</picture>
```

## Database Schema

The `images` column in the `buses` table stores an array of image objects:

```json
[
  {
    "id": "uuid-of-image",
    "originalName": "bus-photo.jpg",
    "uploadedAt": "2024-03-20T10:00:00.000Z",
    "sizes": {
      "thumbnail": "https://cdn.example.com/buses/bus-id/image-id/thumbnail.webp",
      "small": "https://cdn.example.com/buses/bus-id/image-id/small.webp",
      "medium": "https://cdn.example.com/buses/bus-id/image-id/medium.webp",
      "large": "https://cdn.example.com/buses/bus-id/image-id/large.webp",
      "original": "https://cdn.example.com/buses/bus-id/image-id/original.jpg"
    }
  }
]
```

## File Validation

- **Allowed Types**: JPEG, PNG, WebP
- **Max Size**: 10MB
- **Image Processing**: Automatic resizing and format conversion
- **Error Handling**: Comprehensive error messages and cleanup

## Performance Considerations

- **Parallel Processing**: Multiple image sizes processed simultaneously
- **CDN Integration**: Images served through Digital Ocean Spaces CDN
- **WebP Conversion**: Smaller file sizes for modern browsers
- **Lazy Loading**: Use thumbnail for initial load, lazy load larger sizes

## Security Features

- File type validation
- Size limits
- Secure cloud storage with access controls
- Environment-based configuration
- No direct file system access

## Error Handling

The system includes comprehensive error handling for:
- Invalid file types
- File size limits
- Cloud storage failures
- Database transaction failures
- Image processing errors

## Monitoring and Logging

- Upload success/failure logging
- File processing time tracking
- Cloud storage operation logging
- Error stack traces for debugging

## Next Steps for Enhancement

1. **Image Optimization**: Add advanced compression algorithms
2. **Metadata Extraction**: EXIF data processing and storage
3. **Bulk Upload**: Multiple file upload support
4. **Image Editing**: Basic cropping and rotation features
5. **Caching**: Redis caching for frequently accessed images
6. **Analytics**: Upload metrics and usage statistics