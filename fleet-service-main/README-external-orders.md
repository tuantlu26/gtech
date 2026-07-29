# External Order API Setup Guide

This guide explains how to set up and use the new external order API endpoints that allow other services to create orders and issue tickets.

## Overview

The fleet service now provides an endpoint for external services:

**POST** `/api/v1/orders/external` - Create a single order with system tracking

This endpoint uses API key authentication instead of user authentication, making it perfect for service-to-service communication. Each order includes tracking information to identify which external system created it.

## Setup

### 1. Environment Configuration

Add the API key to your environment file:

```bash
# .env or env.dev
API_KEY=your-secure-api-key-here
```

**Important**: Use a strong, unique API key in production and keep it secure.

### 2. CORS Configuration

The main.ts file already includes the necessary CORS headers. If you need to restrict access, update the CORS configuration:

```typescript
// In src/main.ts
app.enableCors({
  origin: ['https://your-external-service.com'], // Restrict to specific origins
  allowedHeaders: [
    'Accept',
    'Authorization',
    'Content-Type',
    'X-Requested-With',
    'x-api-key', // Important: Include x-api-key header
  ],
  // ... other CORS settings
});
```

## API Usage

### Authentication

External services must include the API key in one of these ways:

**Option 1: Header (Recommended)**
```bash
curl -X POST "http://localhost:3001/api/v1/orders/external" \
  -H "x-api-key: your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

**Option 2: Query Parameter**
```bash
curl -X POST "http://localhost:3001/api/v1/orders/external?apiKey=your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

### Single Order Creation

```javascript
// Node.js example
const axios = require('axios');

const createOrder = async () => {
  try {
    const response = await axios.post('http://localhost:3001/api/v1/orders/external', {
      system_id: "booking-platform",
      system_name: "Travel Booking Platform",
      customer_name: "John Doe",
      customer_phone: "+84901234567",
      customer_email: "john.doe@example.com",
      payment_method: "Cash",
      tickets: [
        {
          bus_schedule_id: "schedule-uuid-here",
          dropoff_id: "dropoff-uuid-here",
          departure_date: "2024-12-30",
          quantity: 2
        }
      ]
    }, {
      headers: {
        'x-api-key': 'your-api-key-here',
        'Content-Type': 'application/json'
      }
    });

    console.log('Order created:', response.data.id);
    return response.data;
  } catch (error) {
    console.error('Failed to create order:', error.response?.data || error.message);
  }
};
```

### System Tracking

Every order created through the external API includes system identification:

```javascript
const orderWithTracking = {
  system_id: "your-system-id",        // Required: Unique identifier for your system
  system_name: "Your System Name",    // Optional: Human-readable system name
  customer_name: "John Doe",
  // ... other order fields
};
```

This tracking information allows you to:
- **Identify Order Sources**: See which external system created each order
- **Generate Reports**: Analyze orders by originating system
- **Debug Issues**: Quickly identify the source system when investigating problems
- **Business Intelligence**: Track performance and usage by external systems

### Querying Orders by System

You can retrieve orders created by your system by filtering on the system fields:

```javascript
// Get all orders created by your system
const getOrdersBySystem = async (systemId) => {
  try {
    const response = await axios.get('http://localhost:3001/api/v1/orders', {
      headers: {
        'Authorization': 'Bearer your-jwt-token' // User authentication required for queries
      }
    });

    // Filter orders by your system
    const myOrders = response.data.filter(order => order.issued_by_system === systemId);
    console.log(`Found ${myOrders.length} orders created by system: ${systemId}`);
    return myOrders;
  } catch (error) {
    console.error('Failed to fetch orders:', error.response?.data || error.message);
  }
};

// Usage
const myOrders = await getOrdersBySystem('booking-platform');
```

## API Documentation

Once the server is running, you can access the complete API documentation at:

```
http://localhost:3001/api/docs
```

The Swagger documentation includes:
- Complete endpoint specifications
- Request/response schemas
- API key authentication setup
- Interactive testing interface

## Testing the API

### 1. Start the Development Server

```bash
npm run start:dev
```

### 2. Verify API Key Configuration

Check that the `API_KEY` environment variable is set:

```bash
echo $API_KEY
```

### 3. Test Authentication

Test with an invalid API key to ensure authentication is working:

```bash
curl -X POST "http://localhost:3001/api/v1/orders/external" \
  -H "x-api-key: invalid-key" \
  -H "Content-Type: application/json" \
  -d '{"customer_name":"Test"}'
```

Should return: `401 Unauthorized`

### 4. Test Valid Request

First, you'll need valid UUIDs for `bus_schedule_id` and `dropoff_id`. You can get these from:

- GET `/api/v1/bus-schedules` - for schedule IDs
- GET `/api/v1/bus-dropoffs` - for dropoff IDs

Then test with valid data:

```bash
curl -X POST "http://localhost:3001/api/v1/orders/external" \
  -H "x-api-key: your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "system_id": "test-system",
    "system_name": "Test Integration",
    "customer_name": "Test Customer",
    "customer_phone": "+84901234567",
    "payment_method": "Cash",
    "tickets": [
      {
        "bus_schedule_id": "valid-schedule-uuid",
        "dropoff_id": "valid-dropoff-uuid",
        "departure_date": "2024-12-30",
        "quantity": 1
      }
    ]
  }'
```

## Integration Examples

### Python Example

```python
import requests
import json

def create_order(api_key, order_data):
    headers = {
        'x-api-key': api_key,
        'Content-Type': 'application/json'
    }

    response = requests.post(
        'http://localhost:3001/api/v1/orders/external',
        headers=headers,
        data=json.dumps(order_data)
    )

    if response.status_code == 201:
        return response.json()
    else:
        raise Exception(f'Order creation failed: {response.text}')

# Usage
order_data = {
    "system_id": "python-client",
    "system_name": "Python Integration",
    "customer_name": "Python Customer",
    "payment_method": "Cash",
    "tickets": [
        {
            "bus_schedule_id": "schedule-uuid",
            "dropoff_id": "dropoff-uuid",
            "departure_date": "2024-12-30",
            "quantity": 1
        }
    ]
}

try:
    result = create_order('your-api-key-here', order_data)
    print(f"Order created with ID: {result['id']}")
except Exception as e:
    print(f"Error: {e}")
```

### PHP Example

```php
<?php
function createOrder($apiKey, $orderData) {
    $ch = curl_init();

    curl_setopt($ch, CURLOPT_URL, 'http://localhost:3001/api/v1/orders/external');
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($orderData));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'x-api-key: ' . $apiKey,
        'Content-Type: application/json'
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode === 201) {
        return json_decode($response, true);
    } else {
        throw new Exception('Order creation failed: ' . $response);
    }
}

// Usage
$orderData = [
    'system_id' => 'php-client',
    'system_name' => 'PHP Integration',
    'customer_name' => 'PHP Customer',
    'payment_method' => 'Cash',
    'tickets' => [
        [
            'bus_schedule_id' => 'schedule-uuid',
            'dropoff_id' => 'dropoff-uuid',
            'departure_date' => '2024-12-30',
            'quantity' => 1
        ]
    ]
];

try {
    $result = createOrder('your-api-key-here', $orderData);
    echo "Order created with ID: " . $result['id'];
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
```

## Error Handling

### Common Error Responses

| Status Code | Description | Example Response |
|-------------|-------------|------------------|
| 400 | Bad Request | Missing required fields, invalid data format |
| 401 | Unauthorized | Invalid or missing API key |
| 404 | Not Found | Invalid bus_schedule_id or dropoff_id |
| 500 | Internal Server Error | Database connection issues, server errors |

### Example Error Response

```json
{
  "statusCode": 400,
  "message": [
    "customer_name should not be empty",
    "payment_method must be one of the following values: QR_Code, Cash"
  ],
  "error": "Bad Request"
}
```

## Security Considerations

1. **API Key Management**
   - Use environment variables, never hardcode API keys
   - Rotate API keys regularly
   - Use different API keys for different environments

2. **Network Security**
   - Always use HTTPS in production
   - Consider IP whitelisting for additional security
   - Implement rate limiting if needed

3. **Input Validation**
   - All input is automatically validated by the API
   - Phone numbers must be valid Vietnam format
   - UUIDs must be valid and exist in the system

## Troubleshooting

### Common Issues

1. **401 Unauthorized**
   - Check that API_KEY environment variable is set
   - Verify the API key in your request matches the configured key
   - Ensure the header name is exactly `x-api-key`

2. **404 Not Found**
   - Verify that bus_schedule_id and dropoff_id exist in the system
   - Check that the schedule and dropoff are properly configured

3. **400 Bad Request**
   - Review the error message for specific validation failures
   - Ensure all required fields are provided
   - Check that payment_method is either "Cash" or "QR_Code"

### Debugging Tips

1. **Enable Debug Logging**
   ```bash
   # Add to your environment
   LOG_LEVEL=debug
   ```

2. **Check Server Logs**
   ```bash
   # Monitor logs while testing
   npm run start:dev
   ```

3. **Use Swagger UI**
   Visit `http://localhost:3001/api/docs` to test endpoints interactively

## Next Steps

1. Set up monitoring and logging for external API usage
2. Implement rate limiting if needed
3. Add webhook notifications for order status updates
4. Consider implementing API versioning for future changes
5. Set up automated testing for external API endpoints

For more detailed API documentation, see `docs/external-order-api.md`.