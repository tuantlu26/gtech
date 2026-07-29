# Proxy API

The Proxy API allows you to forward requests to a restricted server that has CORS limitations, enabling your frontend to communicate with it indirectly through this service.

## Overview

The proxy service acts as a middleware that:
1. Receives requests from your frontend
2. Forwards them to the target server (with restricted CORS)
3. Returns the response back to your frontend with proper CORS headers

## Configuration

Add the following environment variable to your `.env` file:

```env
# Target server IP address (will be used for all ports)
PROXY_TARGET_IP=192.168.110.238
```

If not set, it defaults to `192.168.110.238`. The proxy will automatically create endpoints for:
- **Port 3001**: `http://192.168.110.238:3001` (accessible via `/proxy/port3001/*` or `/proxy/*`)
- **Port 2001**: `http://192.168.110.238:2001` (accessible via `/proxy/port2001/*`)
- **Port 5000**: `http://192.168.110.238:5000` (accessible via `/proxy/port5000/*`)

## Usage

### Base URLs
The proxy provides separate endpoints for each port:
- **Port 3001**: `http://your-app/proxy/port3001/` or `http://your-app/proxy/` (default)
- **Port 2001**: `http://your-app/proxy/port2001/`
- **Port 5000**: `http://your-app/proxy/port5000/`

### Forwarding Requests

The proxy forwards any HTTP method (GET, POST, PUT, DELETE, etc.) to the target server.

#### Examples

**Port 3001 (Default):**
```javascript
// Both of these work for port 3001:
fetch('http://your-app/proxy/api/users')
fetch('http://your-app/proxy/port3001/api/users')
```

**Port 2001:**
```javascript
fetch('http://your-app/proxy/port2001/api/data')
  .then(response => response.json())
  .then(data => console.log(data));
```

**Port 5000 (Alarms):**
```javascript
// For the alarms endpoint specifically
fetch('http://your-app/proxy/port5000/alarms/search')
  .then(response => response.json())
  .then(data => console.log(data));
```

**POST Request with Body:**
```javascript
fetch('http://your-app/proxy/port3001/api/users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com'
  })
});
```

**GET Request with Query Parameters:**
```javascript
fetch('http://your-app/proxy/port2001/api/search?page=1&limit=10')
  .then(response => response.json())
  .then(data => console.log(data));
```

## API Endpoints

### Port 3001 (Default)
- **URL:** `/proxy/port3001/*` or `/proxy/*`
- **Method:** `ALL` (GET, POST, PUT, DELETE, etc.)
- **Description:** Forwards requests to `http://192.168.110.238:3001`

### Port 2001
- **URL:** `/proxy/port2001/*`
- **Method:** `ALL` (GET, POST, PUT, DELETE, etc.)
- **Description:** Forwards requests to `http://192.168.110.238:2001`

### Port 5000
- **URL:** `/proxy/port5000/*`
- **Method:** `ALL` (GET, POST, PUT, DELETE, etc.)
- **Description:** Forwards requests to `http://192.168.110.238:5000`

**Request Parameters (All endpoints):**
- Path: Any path after the port prefix will be forwarded to the target server
- Body: Any body content will be forwarded
- Headers: Request headers will be forwarded (except for restricted ones)
- Query Parameters: All query parameters will be forwarded

**Response:**
- Returns the exact response from the target server
- Includes proper CORS headers for frontend access

### Health Check
- **URL:** `/proxy/health`
- **Method:** `GET`
- **Description:** Check if the proxy service is running

**Response:**
```json
{
  "message": "Proxy service is healthy",
  "targetUrls": {
    "port3001": "http://192.168.110.238:3001",
    "port2001": "http://192.168.110.238:2001",
    "port5000": "http://192.168.110.238:5000"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## How It Works

1. **Request Reception:** The proxy receives your frontend request
2. **Header Sanitization:** Removes problematic headers (host, origin, etc.)
3. **URL Construction:** Builds the target URL using the configured base URL
4. **Request Forwarding:** Forwards the request to the target server
5. **Response Processing:** Receives the response from the target server
6. **CORS Headers:** Adds necessary CORS headers to allow frontend access
7. **Response Return:** Returns the response to your frontend

## Error Handling

The proxy handles various error scenarios:

- **Target Server Errors:** Returns the exact error from the target server
- **Network Errors:** Returns a 503 Service Unavailable if the target server is unreachable
- **Timeout Errors:** Returns a 500 Internal Server Error if the request times out (30s timeout)
- **Invalid Requests:** Returns appropriate HTTP status codes for malformed requests

## Security Considerations

1. **Header Filtering:** The proxy removes potentially dangerous headers
2. **Timeout Protection:** Requests are automatically timed out after 30 seconds
3. **Error Sanitization:** Error responses are sanitized to prevent information leakage

## Testing

Run the proxy tests with:
```bash
npm test -- proxy
```

## Example Frontend Integration

```javascript
// Create a proxy client with multi-port support
class ProxyClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(method, path, data = null, port = 'port3001') {
    const url = `${this.baseUrl}/proxy/${port}${path}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    return response.json();
  }

  // Port 3001 methods (default)
  get(path) {
    return this.request('GET', path, null, 'port3001');
  }

  post(path, data) {
    return this.request('POST', path, data, 'port3001');
  }

  // Port 2001 methods
  getFromPort2001(path) {
    return this.request('GET', path, null, 'port2001');
  }

  postToPort2001(path, data) {
    return this.request('POST', path, data, 'port2001');
  }

  // Port 5000 methods
  getFromPort5000(path) {
    return this.request('GET', path, null, 'port5000');
  }

  // Specific method for alarms search
  searchAlarms(query) {
    return this.request('GET', `/alarms/search?${new URLSearchParams(query).toString()}`, null, 'port5000');
  }
}

// Usage
const client = new ProxyClient('http://your-app');

// Port 3001 requests
const users = await client.get('/api/users');
const newUser = await client.post('/api/users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Port 2001 requests
const data = await client.getFromPort2001('/api/data');

// Port 5000 requests (alarms)
const alarms = await client.searchAlarms({
  type: 'error',
  limit: 10
});
```

## Troubleshooting

1. **CORS still not working:** Ensure your frontend is making requests to the proxy URL, not the original server
2. **Target server unreachable:** Check that the `PROXY_TARGET_URL` environment variable is correctly set
3. **Timeout errors:** The target server might be slow; consider increasing the timeout in the proxy service
4. **Authentication issues:** Ensure authentication headers are being passed through correctly