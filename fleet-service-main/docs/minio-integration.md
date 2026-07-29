# MinIO Integration Guide

This document explains how to use the MinIO object storage integration in the Fleet Service.

## Overview

The Fleet Service now uses MinIO as its object storage solution for handling file uploads, particularly bus images. MinIO provides S3-compatible object storage that can be run locally or in production.

## Features

- **Image Upload & Processing**: Automatically processes uploaded images into multiple sizes (thumbnail, small, medium, large, original)
- **WebP Support**: Optional WebP format generation for better compression
- **Multiple Size Generation**: Creates optimized versions for different use cases
- **Secure Storage**: Files are stored in MinIO with proper access controls
- **Public URLs**: Generates public URLs for accessing uploaded images

## Setup

### 1. Environment Variables

The following environment variables are used for MinIO configuration:

```bash
MINIO_ENDPOINT=minio          # MinIO server endpoint
MINIO_PORT=9000              # MinIO server port
MINIO_ACCESS_KEY=minioadmin  # MinIO access key
MINIO_SECRET_KEY=minioadmin  # MinIO secret key
MINIO_USE_SSL=false          # Whether to use SSL
MINIO_BUCKET_NAME=fleet-storage  # Default bucket name
```

### 2. Docker Compose Setup

The `docker-compose.yml` file includes MinIO service:

```yaml
services:
  minio:
    image: minio/minio:latest
    ports:
      - '9000:9000'      # MinIO API
      - '9001:9001'      # MinIO Console
    environment:
      - MINIO_ROOT_USER=minioadmin
      - MINIO_ROOT_PASSWORD=minioadmin
    volumes:
      - minio-data:/data
    command: server /data --console-address ":9001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 20s
      retries: 3
```

### 3. Running the Services

To start all services including MinIO:

```bash
# Using Docker Compose v2
docker compose up -d

# Or using Docker Compose v1
docker-compose up -d
```

### 4. Accessing MinIO Console

Once running, you can access the MinIO console at:
- URL: http://localhost:9001
- Username: minioadmin
- Password: minioadmin

## API Usage

### Upload Bus Image

```bash
POST /v1/fleets/{fleetId}/buses/{busId}/images
Content-Type: multipart/form-data

# Form data:
# file: [image file]
# generateWebP: true (optional)
```

**Response:**
```json
{
  "id": "uuid-v4",
  "originalName": "bus-image.jpg",
  "sizes": {
    "thumbnail": "http://localhost:9000/fleet-storage/buses/uuid/thumbnail_timestamp.jpg",
    "small": "http://localhost:9000/fleet-storage/buses/uuid/small_timestamp.jpg",
    "medium": "http://localhost:9000/fleet-storage/buses/uuid/medium_timestamp.jpg",
    "large": "http://localhost:9000/fleet-storage/buses/uuid/large_timestamp.jpg",
    "original": "http://localhost:9000/fleet-storage/buses/uuid/original_timestamp.jpg"
  },
  "uploadedAt": "2024-03-20T10:00:00Z"
}
```

### Get Bus Images

```bash
GET /v1/fleets/{fleetId}/buses/{busId}/images
```

### Delete Bus Image

```bash
DELETE /v1/fleets/{fleetId}/buses/{busId}/images/{imageId}
```

## Image Processing

The service automatically processes uploaded images:

1. **Validation**: Checks file type (JPEG, PNG, WebP) and size (max 10MB)
2. **Size Generation**: Creates multiple sizes:
   - Thumbnail: 150px
   - Small: 300px
   - Medium: 600px
   - Large: 1200px
   - Original: unchanged
3. **Format Optimization**: Converts to JPEG with 85% quality
4. **WebP Generation**: Optional WebP versions for better compression
5. **Storage**: Uploads all versions to MinIO with proper metadata

## File Structure in MinIO

Files are organized in the following structure:

```
fleet-storage/
├── buses/
│   └── {bus-id}/
│       ├── original_{timestamp}.jpg
│       ├── thumbnail_{timestamp}.jpg
│       ├── small_{timestamp}.jpg
│       ├── medium_{timestamp}.jpg
│       ├── large_{timestamp}.jpg
│       ├── thumbnail_{timestamp}.webp (if enabled)
│       ├── small_{timestamp}.webp (if enabled)
│       ├── medium_{timestamp}.webp (if enabled)
│       └── large_{timestamp}.webp (if enabled)
└── other-folders/
```

## Configuration

### MinioConfigService

The `MinioConfigService` handles:
- MinIO client initialization
- Bucket creation and management
- Bucket policy configuration
- URL generation (public and presigned)

### FileService

The `FileService` provides:
- Image upload and processing
- Image deletion
- File validation
- URL generation

## Production Considerations

1. **Security**: Change default credentials in production
2. **SSL**: Enable SSL for production deployments
3. **Backup**: Configure MinIO backup strategies
4. **Scaling**: Consider MinIO clustering for high availability
5. **CDN**: Use a CDN for better image delivery performance

## Troubleshooting

### Common Issues

1. **Connection Refused**: Ensure MinIO service is running
2. **Bucket Not Found**: Service automatically creates buckets on startup
3. **Permission Denied**: Check MinIO credentials and bucket policies
4. **Image Processing Errors**: Ensure Sharp library is properly installed

### Logs

Check application logs for MinIO-related errors:
```bash
# Docker logs
docker logs fleet-management-service

# Application logs will show:
# ✅ MinIO configuration initialized successfully
# 📦 Created bucket: fleet-storage
# 🔒 Set public read policy for bucket: fleet-storage
```

## Dependencies

The integration uses the following packages:
- `minio`: MinIO client for Node.js
- `sharp`: Image processing library
- `multer`: File upload handling
- `uuid`: Unique ID generation

## Migration from Placeholder

If you're migrating from the previous placeholder implementation:
1. Existing image references in the database will continue to work
2. New uploads will use the MinIO storage
3. Consider running a migration script to move existing files to MinIO if needed