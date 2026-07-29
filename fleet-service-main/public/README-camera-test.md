# Camera Streaming Test Page

## 📍 Access the Test Page

After starting your development server, access the test page at:
```
http://localhost:3001/camera-streaming-test.html
```

## 🚀 Quick Start

1. **Get JWT Token**: First, you need to login and get a JWT token from your auth endpoint
2. **Enter Token**: Paste your JWT token in the authentication section and click "Save Token"
3. **Create Camera**: Fill out the camera form with your RTSP camera details
4. **Start Streaming**: Click "Start Stream" on any camera to begin RTSP to HLS conversion
5. **Watch Stream**: The video player will automatically load and play the HLS stream

## 🎬 Features

### Camera Management
- ✅ Create new cameras with RTSP details
- ✅ View all existing cameras
- ✅ Delete cameras
- ✅ Test camera connections

### Streaming Control
- ✅ Start/Stop streaming for individual cameras
- ✅ View active streams
- ✅ Stop all streams at once
- ✅ Real-time streaming status

### Video Player
- ✅ HLS.js integration for cross-browser support
- ✅ Automatic stream loading
- ✅ Error handling and status messages
- ✅ Responsive design

## 🔧 Test Camera Data

For quick testing, you can use these sample values:

```
Camera Name: Test Camera 1
IP Address: 192.168.1.100
Port: 554
Username: admin
Password: password123
RTSP Path: /stream
Brand: hikvision
```

## 📱 How to Use

1. **Authentication**
   - Login through your auth endpoint to get JWT token
   - Enter and save the token in the test page

2. **Create Camera**
   - Fill out the camera creation form
   - Click "Create Camera"
   - Camera will appear in the list below

3. **Start Streaming**
   - Click "Start Stream" on any camera
   - Wait for FFmpeg to begin conversion
   - Video will automatically load in the player

4. **Monitor Streams**
   - Check active streams with "Check Active Streams"
   - Stop individual streams or all streams
   - View real-time streaming status

## 🔍 Troubleshooting

**Token Issues**
- Make sure JWT token is valid and not expired
- Check browser console for authentication errors

**Camera Connection**
- Use "Test Connection" button to verify camera access
- Ensure camera IP and credentials are correct
- Check if camera is on the same network

**Streaming Issues**
- Verify FFmpeg is installed in Docker container
- Check if HLS files are being generated in `public/hls/`
- Look at browser console for HLS.js errors

**Video Player Issues**
- Some browsers may require user interaction to play video
- Check if HLS.js is loading properly
- Ensure video codec is supported

## 🌐 Browser Support

- **Chrome/Edge**: Full support with HLS.js
- **Firefox**: Full support with HLS.js
- **Safari**: Native HLS support
- **Mobile**: iOS Safari native, Android Chrome with HLS.js

## 📝 Notes

- HLS segments are automatically cleaned up
- Multiple cameras can stream simultaneously
- Streams persist until manually stopped
- Token is saved in localStorage for convenience