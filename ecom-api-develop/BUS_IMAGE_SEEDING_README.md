# Bus Image Seeding System

A comprehensive system for downloading and seeding bus images from web sources to populate all buses in the system with random high-quality images.

## Features

- ✅ **Automated Image Download**: Downloads 20 high-quality bus images from Unsplash
- ✅ **Image Processing**: Processes images through the existing FileService with multiple sizes
- ✅ **Random Assignment**: Assigns 1-3 random images to each bus in the system
- ✅ **Cloud Storage**: Uploads images to Digital Ocean Spaces via FileService
- ✅ **Cleanup**: Automatically cleans up temporary files after processing
- ✅ **Comprehensive Logging**: Detailed logging throughout the process
- ✅ **Error Handling**: Robust error handling for network and processing failures

## API Endpoints

### Seed Bus Images (via Bus Controller)
```http
POST /v1/fleets/{fleetId}/buses/seed-images
```

### Seed Bus Images (via Data Seeding Controller)
```http
POST /api/v1/seed/bus-images
```

Both endpoints return the same response:
```json
{
  "downloadedCount": 20,
  "processedCount": 18,
  "updatedBusesCount": 60
}
```

## How It Works

### 1. Image Download Phase
- Downloads 20 high-quality bus images from Unsplash
- Uses 1200px width for better quality
- Includes proper delays between downloads to be respectful to the source
- Saves images temporarily to `temp-bus-images/` directory

### 2. Image Processing Phase
- Processes each downloaded image through the FileService
- Generates multiple sizes (thumbnail, small, medium, large, original)
- Optionally generates WebP versions for better compression
- Uploads to Digital Ocean Spaces cloud storage

### 3. Bus Assignment Phase
- Retrieves all buses from the database
- Randomly assigns 1-3 images to each bus
- Creates unique image copies to avoid conflicts
- Updates bus records with the new image metadata

### 4. Cleanup Phase
- Removes all temporary downloaded files
- Cleans up the temporary directory if empty

## Image Sources

The system uses high-quality bus images from Unsplash, which are free to use under the Unsplash License. The images include:

- Modern city buses
- Tour buses
- Public transportation vehicles
- Various bus types and angles

## File Structure

```
src/
├── bus/
│   ├── bus-image-seeder.service.ts    # Main seeding service
│   ├── bus.controller.ts              # Bus controller with seeding endpoint
│   ├── bus.module.ts                  # Updated to include seeder service
│   └── entities/bus.entity.ts         # Bus entity with images field
├── data/
│   ├── seed-data.controller.ts        # Data seeding controller
│   └── seed-data.module.ts            # Updated to include bus module
└── shared/
    └── services/file.service.ts       # File upload and processing service
```

## Usage Examples

### Using the API

```bash
# Seed bus images via data seeding endpoint
curl -X POST http://localhost:3000/api/v1/seed/bus-images

# Seed bus images via bus controller (requires fleetId)
curl -X POST http://localhost:3000/v1/fleets/{fleetId}/buses/seed-images
```

### Using the Service Directly

```typescript
import { BusImageSeederService } from './bus/bus-image-seeder.service';

@Injectable()
export class MyService {
  constructor(private readonly busImageSeederService: BusImageSeederService) {}

  async seedImages() {
    const result = await this.busImageSeederService.seedBusImagesFromWeb();
    console.log(`Downloaded: ${result.downloadedCount}`);
    console.log(`Processed: ${result.processedCount}`);
    console.log(`Updated buses: ${result.updatedBusesCount}`);
  }
}
```

## Configuration

The seeding process uses the existing FileService configuration:

- **DO_SPACES_BUCKET_NAME**: Digital Ocean Spaces bucket name
- **DO_SPACES_CDN_URL**: CDN URL for serving images
- **AWS credentials**: For Digital Ocean Spaces access

## Error Handling

The system includes comprehensive error handling:

- **Network failures**: Continues with remaining images if some downloads fail
- **Processing errors**: Logs errors but continues with other images
- **Database errors**: Logs errors for individual bus updates but continues
- **Cleanup errors**: Logs cleanup failures but doesn't affect the main process

## Logging

Detailed logging is provided throughout the process:

```
🚀 Starting bus image seeding process...
🖼️  Downloading Hyundai bus images...
Downloading image 1/20...
✅ Downloaded image 1: hyundai-bus-1-uuid.jpg
⚙️  Processing downloaded images...
✅ Processed hyundai-bus-1-uuid.jpg
🚐 Updating all bus images...
Found 60 buses to update
✅ Updated bus 51F-123.45 with 2 images
🧹 Cleaning up temporary files...
🎉 Bus image seeding completed successfully!
📊 Results: {
  "downloadedCount": 20,
  "processedCount": 18,
  "updatedBusesCount": 60
}
```

## Performance Considerations

- **Download Speed**: 500ms delay between downloads to be respectful to image sources
- **Memory Usage**: Images are processed one at a time to manage memory
- **Storage**: Temporary files are cleaned up automatically
- **Concurrent Updates**: Bus updates are processed sequentially to avoid conflicts

## Customization

### Adding More Image Sources

To add more image sources, update the `imageUrls` array in `BusImageSeederService`:

```typescript
const imageUrls = [
  // Add your image URLs here
  'https://your-image-source.com/bus1.jpg',
  'https://your-image-source.com/bus2.jpg',
  // ...
];
```

### Changing Image Assignment Logic

Modify the `updateAllBusImages` method to change how images are assigned:

```typescript
// Current: 1-3 random images per bus
const numImages = Math.floor(Math.random() * 3) + 1;

// Example: Always 2 images per bus
const numImages = 2;

// Example: Based on bus type
const numImages = bus.bus_type === 'limousine' ? 3 : 1;
```

## Troubleshooting

### Common Issues

1. **Network timeouts**: Check internet connection and image source availability
2. **Storage errors**: Verify Digital Ocean Spaces configuration
3. **No buses found**: Ensure buses are seeded before running image seeding
4. **Permission errors**: Check file system permissions for temporary directory

### Debug Mode

Enable debug logging by setting the log level to debug in your NestJS configuration.

## License

This system uses images from Unsplash under the Unsplash License, which allows free use for any purpose.