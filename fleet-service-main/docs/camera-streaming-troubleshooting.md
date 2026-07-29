# Camera Streaming Troubleshooting Guide

## Common Issues and Solutions

### 1. Proxy Server Returns 404 Error

**Error Message:**
```
Error opening input file https://iparking-proxy-tang-2.ngrok.app/stream?rtsp=...
Server returned 404 Not Found
```

**Possible Causes and Solutions:**

#### A. Proxy Server Not Configured
- **Issue**: The proxy server doesn't have the `/stream` endpoint
- **Solution**: Verify your proxy server supports the expected endpoint format
- **Check**: Access `https://iparking-proxy-tang-2.ngrok.app/stream` directly in browser

#### B. Incorrect Proxy URL Format
- **Issue**: The proxy expects a different URL format
- **Solution**: Check your proxy server documentation for the correct format
- **Expected Format**: `{PROXY_BASE_URL}/stream?rtsp={encoded_rtsp_url}&port={port}`

#### C. Proxy Server Not Running
- **Issue**: The ngrok tunnel or proxy server is down
- **Solution**:
  1. Check if ngrok is running: `ngrok status`
  2. Verify the tunnel URL is correct
  3. Test proxy accessibility: `curl https://iparking-proxy-tang-2.ngrok.app`

### 2. Double URL Encoding Issues

**Error**: Passwords with special characters cause encoding problems

**Solution**: The system now uses `getRawRtspUrl()` for proxy connections to avoid double encoding:
- Raw RTSP URL is generated without password encoding
- Then the entire URL is URL-encoded once for the proxy

### 3. Password Special Characters

**Issue**: Passwords containing `@`, `%`, `:` or other special characters

**Examples of Problematic Passwords:**
- `password@123`
- `pass%word`
- `user:pass`

**Solution**: The system automatically handles these, but you can verify using the test tools:
- Use `/proxy-url-test.html` to verify URL generation
- Check `/debug-stream.html` for actual URLs being used

## Debugging Steps

### Step 1: Verify Proxy URL Generation
1. Access: `http://localhost:3001/proxy-url-test.html`
2. Enter your camera details
3. Check both raw and encoded URLs
4. Verify the proxy URL format matches your server's expectations

### Step 2: Test Proxy Server Directly
```bash
# Test if proxy base URL is accessible
curl -I https://iparking-proxy-tang-2.ngrok.app

# Test if stream endpoint exists (may return 400, but not 404)
curl -I "https://iparking-proxy-tang-2.ngrok.app/stream"
```

### Step 3: Check Camera Debug Information
1. Create a camera through the API
2. Access: `http://localhost:3001/debug-stream.html`
3. Enter camera ID and click "Get Debug Info"
4. Review the generated URLs

### Step 4: Verify Environment Configuration
```bash
# Check if proxy base URL is set correctly
echo $CAMERA_PROXY_BASE_URL

# Should output: https://iparking-proxy-tang-2.ngrok.app
```

## Common Solutions

### Update Proxy Base URL
If your ngrok URL changes:

1. **Environment Variable**:
   ```bash
   export CAMERA_PROXY_BASE_URL=https://your-new-tunnel.ngrok.app
   ```

2. **Docker Environment**:
   ```bash
   # In your .env file
   CAMERA_PROXY_BASE_URL=https://your-new-tunnel.ngrok.app
   ```

3. **Restart Application** after changing environment variables

### Test Different Proxy Formats
If the default format doesn't work, you might need to modify the `getProxyUrl()` method to match your proxy server's expected format.

**Current Format:**
```
https://proxy.com/stream?rtsp={encoded_rtsp}&port={port}
```

**Alternative Formats** (modify if needed):
```
https://proxy.com/rtsp?url={encoded_rtsp}
https://proxy.com/stream/{encoded_rtsp}
https://proxy.com?rtsp={encoded_rtsp}&port={port}
```

## Logs Analysis

### Successful Connection Logs
```
[StreamService] Camera details for camera-id:
[StreamService]   Raw RTSP URL: rtsp://admin:password@192.168.1.100:554/stream
[StreamService]   Proxy URL: https://proxy.com/stream?rtsp=rtsp%3A%2F%2F...
[StreamService] Starting FFmpeg with args: ...
[StreamService] FFmpeg stderr: [stream data...]
```

### Failed Connection Logs
```
[StreamService] FFmpeg stderr: Error opening input: Server returned 404 Not Found
[StreamService] FFmpeg process failed with exit code 8
```

## Contact Information

If you continue to have issues:
1. Check that your proxy server documentation matches the expected URL format
2. Verify ngrok tunnel is active and accessible
3. Test with a simple RTSP URL first (no special characters in password)
4. Use the debug tools to verify URL generation