# Camera Streaming Proxy Configuration

## Overview

The camera streaming system has been updated to use a forward proxy URL to connect to cameras in your LAN network through an ngrok tunnel or similar proxy service.

## Configuration

### Environment Variable

Set the `CAMERA_PROXY_BASE_URL` environment variable to configure your proxy base URL:

```bash
CAMERA_PROXY_BASE_URL=https://iparking-proxy-tang-2.ngrok.app
```

If not set, it defaults to `https://iparking-proxy-tang-2.ngrok.app`.

### Proxy URL Format

The system generates proxy URLs in the following format:

```
{CAMERA_PROXY_BASE_URL}/stream?rtsp={encoded_rtsp_url}&port={camera_port}
```

**Example:**
- Original RTSP URL: `rtsp://admin:password123@192.168.1.100:554/stream`
- Generated Proxy URL: `https://iparking-proxy-tang-2.ngrok.app/stream?rtsp=rtsp%3A%2F%2Fadmin%3Apassword123%40192.168.1.100%3A554%2Fstream&port=554`

## Changes Made

1. **Camera Entity (`src/devices/camera-streaming/entities/camera.entity.ts`)**:
   - Added `getProxyUrl()` method to generate proxy URLs
   - Uses environment variable for configurable proxy base URL

2. **Stream Service (`src/devices/camera-streaming/services/stream.service.ts`)**:
   - Updated to use proxy URL instead of direct RTSP connection
   - Modified FFmpeg arguments for HTTP streaming instead of RTSP
   - Added proxy URL to debug information

3. **Environment Configuration**:
   - Added `CAMERA_PROXY_BASE_URL` to `env.example`

## FFmpeg Configuration

The FFmpeg arguments have been optimized for HTTP streaming:

- Removed RTSP-specific options (`-rtsp_transport`, `-rtsp_flags`)
- Added HTTP reconnection options (`-reconnect`, `-reconnect_at_eof`, `-reconnect_streamed`)
- Maintained HLS output configuration

## Usage

The camera streaming API endpoints remain the same:

- `POST /devices/cameras/:id/stream/start` - Start streaming
- `DELETE /devices/cameras/:id/stream/stop` - Stop streaming
- `GET /devices/cameras/:id/stream/debug` - Get debug information (now includes proxy URL)

## Debugging

Use the debug endpoint to verify proxy URL generation:

```bash
GET /devices/cameras/{camera_id}/stream/debug
```

The response will include both the original RTSP URL and the generated proxy URL for troubleshooting.