# External Order API

This document describes the API endpoints available for external services to create orders and issue tickets in the fleet service system.

## Authentication

External services must authenticate using an API key in one of the following ways:

1. **Header**: Include the API key in the `x-api-key` header
2. **Query Parameter**: Include the API key as `apiKey` query parameter

```bash
# Using header
curl -X POST "https://api.fleet-service.com/v1/orders/external" \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{...}'

# Using query parameter
curl -X POST "https://api.fleet-service.com/v1/orders/external?apiKey=YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

## Endpoints

### Create Single Order

**POST** `/v1/orders/external`

Creates a single order with associated tickets from an external service and tracks which system issued the order.

#### Request Body

```json
{
  "system_id": "booking-platform",
  "system_name": "Travel Booking Platform",
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "customer_email": "john.doe@example.com",
  "payment_method": "Cash",
  "tickets": [
    {
      "bus_schedule_id": "c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33",
      "dropoff_id": "d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44",
      "departure_date": "2024-07-30",
      "quantity": 2
    }
  ]
}
```

#### Response

```json
{
  "id": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "customer_email": "john.doe@example.com",
  "total_amount": 150.75,
  "status": "Paid",
  "payment_method": "Cash",
  "issued_by_system": "booking-platform",
  "external_system_name": "Travel Booking Platform",
  "created_at": "2023-01-01T12:00:00.000Z",
  "updated_at": "2023-01-01T12:30:00.000Z",
  "tickets": [
    {
      "id": "ticket-123",
      "ticket_number": "TKT-ABC12345",
      "price": 75.38,
      "departure_date": "2024-07-30",
      "quantity": 2,
      "bus_schedule": {
        "id": "schedule-456",
        "departure_time": "08:00:00",
        "departure_place": {
          "name": "Ho Chi Minh City"
        },
        "bus": {
          "license_plate": "51A-12345",
          "fleet": {
            "name": "Express Transport"
          }
        }
      },
      "dropoff": {
        "arrival_place": {
          "name": "Da Nang"
        }
      }
    }
  ]
}
```

### System Identification

Each order created through the external API includes system tracking information:

- **`issued_by_system`**: The unique identifier of the external system (required)
- **`external_system_name`**: Human-readable name of the external system (optional)

This allows you to:
- Track which external service created each order
- Generate reports on order sources
- Implement system-specific business logic
- Debug issues by identifying the originating system

## Data Types

### Order

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `system_id` | string | Yes | Unique identifier of the external system |
| `system_name` | string | No | Human-readable name of the external system |
| `customer_name` | string | Yes | Name of the customer |
| `customer_phone` | string | No | Phone number (Vietnam format) |
| `customer_email` | string | No | Email address |
| `payment_method` | enum | Yes | Payment method: `"Cash"` or `"QR_Code"` |
| `tickets` | array | Yes | Array of ticket objects |

### Ticket

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `bus_schedule_id` | string | Yes | UUID of the bus schedule |
| `dropoff_id` | string | Yes | UUID of the dropoff location |
| `departure_date` | string | Yes | Departure date in ISO format (YYYY-MM-DD) |
| `quantity` | number | Yes | Number of tickets (minimum 1) |

## Error Responses

### 400 Bad Request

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

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Invalid API key",
  "error": "Unauthorized"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Bus schedule with ID \"invalid-id\" not found",
  "error": "Not Found"
}
```

## Environment Setup

To use the external order API, ensure the following environment variable is configured:

```bash
API_KEY=your-secure-api-key-here
```

## Security Considerations

1. **API Key Security**: Store API keys securely and rotate them regularly
2. **HTTPS Only**: All API calls should be made over HTTPS in production
3. **Rate Limiting**: Consider implementing rate limiting for external API calls
4. **Input Validation**: All input data is validated according to the defined schemas

## Integration Examples

### Node.js with Axios

```javascript
const axios = require('axios');

const createOrder = async (orderData) => {
  try {
    const response = await axios.post(
      'https://api.fleet-service.com/v1/orders/external',
      orderData,
      {
        headers: {
          'x-api-key': process.env.FLEET_API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error.response.data);
    throw error;
  }
};
```

### Python with Requests

```python
import requests
import json

def create_order(order_data, api_key):
    headers = {
        'x-api-key': api_key,
        'Content-Type': 'application/json'
    }

    response = requests.post(
        'https://api.fleet-service.com/v1/orders/external',
        headers=headers,
        data=json.dumps(order_data)
    )

    if response.status_code == 201:
        return response.json()
    else:
        response.raise_for_status()
```

### PHP with cURL

```php
<?php
function createOrder($orderData, $apiKey) {
    $ch = curl_init();

    curl_setopt($ch, CURLOPT_URL, 'https://api.fleet-service.com/v1/orders/external');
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
?>