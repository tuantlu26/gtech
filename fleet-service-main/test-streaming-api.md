# Camera Streaming API Testing Guide

## Prerequisites

1. Make sure the server is running with FFmpeg installed
2. Insert test camera data using the provided SQL script
3. Have a valid JWT token for authentication

## API Endpoints

### 1. Create a Camera

```bash
curl -X POST http://localhost:3001/api/v1/devices/cameras \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Camera 213",
    "ip": "192.168.1.213",
    "port": 554,
    "username": "admin",
    "password": "abcd@1989@",
    "path": "/stream",
    "brand": "hikvision"
  }'
```

### 2. Get All Cameras

```bash
curl -X GET "http://localhost:3001/api/v1/devices/cameras?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Get Camera by ID

```bash
curl -X GET http://localhost:3001/api/v1/devices/cameras/camera_213 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Start Streaming

```bash
curl -X POST http://localhost:3001/api/v1/devices/cameras/camera_213/stream/start \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Response:
```json
{
  "streamUrl": "/hls/camera_213/index.m3u8",
  "cameraId": "camera_213",
  "isActive": true,
  "startTime": "2023-12-01T12:00:00Z"
}
```

### 5. Check Stream Status

```bash
curl -X GET http://localhost:3001/api/v1/devices/cameras/camera_213/stream/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 6. Get Active Streams

```bash
curl -X GET http://localhost:3001/api/v1/devices/cameras/streams/active \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 7. Stop Streaming

```bash
curl -X DELETE http://localhost:3001/api/v1/devices/cameras/camera_213/stream/stop \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 8. Stop All Streams

```bash
curl -X DELETE http://localhost:3001/api/v1/devices/cameras/streams/stop-all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Frontend Integration

### HTML Video Player

```html
<!DOCTYPE html>
<html>
<head>
    <title>Camera Stream</title>
    <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
</head>
<body>
    <video id="camera-stream" controls autoplay muted width="640" height="480">
        <source src="/hls/camera_213/index.m3u8" type="application/x-mpegURL">
        Your browser does not support the video tag.
    </video>

    <script>
        const video = document.getElementById('camera-stream');
        const videoSrc = '/hls/camera_213/index.m3u8';

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Native HLS support (Safari, iOS)
            video.src = videoSrc;
        } else if (Hls.isSupported()) {
            // Use HLS.js for other browsers
            const hls = new Hls();
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
        }
    </script>
</body>
</html>
```

### React Component Example

```jsx
import React, { useEffect, useRef } from 'react';
import Hls from 'hls.js';

const CameraStream = ({ cameraId }) => {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const videoSrc = `/hls/${cameraId}/index.m3u8`;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = videoSrc;
    } else if (Hls.isSupported()) {
      const hls = new Hls();
      hlsRef.current = hls;
      hls.loadSource(videoSrc);
      hls.attachMedia(video);
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [cameraId]);

  return (
    <video
      ref={videoRef}
      controls
      autoPlay
      muted
      style={{ width: '640px', height: '480px' }}
    />
  );
};

export default CameraStream;
```

## Testing Steps

1. **Start the server**: `npm run start:dev`
2. **Create/Insert test camera data** using the SQL script
3. **Get JWT token** by logging in through the auth endpoint
4. **Test camera CRUD operations** using the API endpoints above
5. **Start streaming** for a camera
6. **Access the HLS stream** at `http://localhost:3001/hls/camera_213/index.m3u8`
7. **Use the HTML player** to view the stream in a browser

## Troubleshooting

- **FFmpeg not found**: Make sure FFmpeg is installed and in the PATH
- **Stream not starting**: Check camera IP, credentials, and network connectivity
- **HLS files not generating**: Check file permissions and public/hls directory exists
- **Authentication issues**: Ensure JWT token is valid and not expired

## Notes

- The RTSP URL format: `rtsp://username:password@ip:port/path`
- HLS segments are automatically cleaned up with the `delete_segments` flag
- Streams are automatically stopped when the process exits
- The system supports multiple concurrent streams