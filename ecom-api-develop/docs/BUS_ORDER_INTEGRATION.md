# Bus Order Integration

This document explains how to use the bus order system that creates orders locally first and then sends them to the transport service for processing.

## Overview

The bus order system allows you to:
1. **Create orders locally** - Generate local order and ticket numbers first
2. **Send to transport service** - Submit the order to external transport API
3. **Update with external data** - Enhance local order with transport service response
4. **Manage order status** - Update and track order status

## Architecture

The system consists of:
- **Bus Order Controller**: API endpoints for creating and managing bus orders
- **Bus Order Service**: Business logic for local creation and external synchronization
- **Bus Order Entity**: Local storage for order information
- **Bus Ticket Entity**: Local storage for individual tickets within orders

## Data Flow

The improved flow ensures orders are always created locally first:

1. **Local Order Creation**: Create order and tickets locally with generated numbers
2. **External Submission**: Send the local order data to transport service
3. **Data Enhancement**: Update local order with transport service response (customer info, pricing, etc.)
4. **Response**: Return the complete order with both local and external data

## API Endpoints

### Create Bus Order
```
POST /api/v1/bus-orders
```

Creates an order locally first, then sends it to the transport service and updates with the response.

**Request Body:**
```json
{
  "system_id": "booking-platform",
  "payment_method": "Cash",
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "customer_email": "john@example.com",
  "tickets": [
    {
      "bus_schedule_id": "schedule-uuid-here",
      "dropoff_id": "dropoff-uuid-here",
      "departure_date": "2024-12-30",
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
      "order_number": "BO202412300001",
  "external_order_id": "EXT-ORD-12345",
  "customer_name": "Customer Name",
  "customer_phone": "+84901234567",
  "customer_email": "customer@example.com",
  "payment_method": "Cash",
  "payment_status": "pending",
  "status": "confirmed",
  "total_amount": 250000,
  "notes": "Order created via Travel Booking Platform",
  "created_at": "2024-01-01T00:00:00Z",
  "tickets": [
    {
      "id": "ticket-uuid",
      "ticket_number": "TKT-20241230-0001",
      "external_ticket_id": "EXT-TKT-12345",
      "bus_schedule_id": "schedule-uuid-here",
      "dropoff_id": "dropoff-uuid-here",
      "departure_date": "2024-12-30",
      "quantity": 2,
      "price": 125000,
      "status": "active",
      "departure_location": "Hà Nội Central Station",
      "arrival_location": "Ninh Bình Bus Station",
      "departure_time": "08:00:00",
      "arrival_time": "10:30:00",
      "seat_number": "A12"
    }
  ]
}
```

### Get Order by ID
```
GET /api/v1/bus-orders/{id}
```

Retrieves order details including all tickets.

### Get All Orders
```
GET /api/v1/bus-orders?page=1&limit=20
```

Retrieves all orders with pagination support.

### Update Order Status
```
PUT /api/v1/bus-orders/{id}/status
```

Updates the status of an existing order.

**Request Body:**
```json
{
  "status": "confirmed"
}
```

### Health Check
```
GET /api/v1/bus-orders/admin/test
```

Health check endpoint for monitoring.

## External Service Integration

When sending orders to the transport service, the system includes:

**Request to Transport Service:**
```json
{
  "system_id": "booking-platform",
  "payment_method": "Cash",
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "customer_email": "john@example.com",
  "tickets": [
    {
      "bus_schedule_id": "schedule-uuid-here",
      "dropoff_id": "dropoff-uuid-here",
      "departure_date": "2024-12-30",
      "quantity": 2
    }
  ]
}
```

**Expected Response from Transport Service:**
```json
{
  "id": "EXT-ORD-12345",
  "status": "confirmed",
  "total_amount": 250000,
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "customer_email": "john@example.com",
  "payment_method": "Cash",
  "tickets": [
    {
      "id": "EXT-TKT-12345",
      "local_ticket_id": "ticket-uuid",
      "price": 125000,
      "seat_number": "A12",
      "departure_location": "Hà Nội Central Station",
      "arrival_location": "Ninh Bình Bus Station",
      "departure_time": "08:00:00",
      "arrival_time": "10:30:00"
    }
  ]
}
```

## Usage Examples

### Node.js Example
```javascript
const axios = require('axios');

const createBusOrder = async () => {
  try {
    const response = await axios.post('http://localhost:3000/api/v1/bus-orders', {
      system_id: "my-booking-system",
      payment_method: "Cash",
      customer_name: "John Doe",
      customer_phone: "+84901234567",
      customer_email: "john@example.com",
      tickets: [
        {
          bus_schedule_id: "valid-schedule-uuid",
          dropoff_id: "valid-dropoff-uuid",
          departure_date: "2024-12-30",
          quantity: 1
        }
      ]
    });

    console.log('Order created:', response.data);
    console.log('Local Order Number:', response.data.order_number);
    console.log('External Order ID:', response.data.external_order_id);

    return response.data;
  } catch (error) {
    console.error('Failed to create order:', error.response?.data || error.message);
  }
};
```

### Python Example
```python
import requests
import json

def create_bus_order():
    order_data = {
        "system_id": "python-booking-system",
        "payment_method": "Cash",
        "customer_name": "Jane Doe",
        "customer_phone": "+84901234567",
        "customer_email": "jane@example.com",
        "tickets": [
            {
                "bus_schedule_id": "valid-schedule-uuid",
                "dropoff_id": "valid-dropoff-uuid",
                "departure_date": "2024-12-30",
                "quantity": 2
            }
        ]
    }

    response = requests.post(
        'http://localhost:3000/api/v1/bus-orders',
        headers={'Content-Type': 'application/json'},
        data=json.dumps(order_data)
    )

    if response.status_code == 201:
        order = response.json()
        print(f"Local Order: {order['order_number']}")
        print(f"External ID: {order['external_order_id']}")
        return order
    else:
        raise Exception(f'Order creation failed: {response.text}')
```

## System Requirements

Your system needs to provide:
- **`system_id`**: Unique identifier for your system (required, sent to transport service)
- **`payment_method`**: Payment method - "QR_Code" or "Cash" (optional, defaults to "Cash")
- **`customer_name`**: Customer's full name (required)
- **`customer_phone`**: Customer's phone number (required)
- **`customer_email`**: Customer's email address (optional)
- **`tickets`**: Array of ticket requests with:
  - `bus_schedule_id`: Valid schedule UUID from transport service
  - `dropoff_id`: Valid dropoff location UUID
  - `departure_date`: Date in YYYY-MM-DD format
  - `quantity`: Number of tickets (minimum 1)

## Local Storage and External Enhancement

The system creates local orders first with:
- **Generated Order/Ticket Numbers**: Local identification system
- **Basic Information**: Schedule IDs, dates, quantities
- **Default Values**: Pending status, placeholder customer info

Then enhances with transport service data:
- **Customer Information**: name, phone, email from transport service
- **Payment Details**: method, status from transport service
- **Pricing**: total amount, individual ticket prices
- **Location Details**: departure/arrival locations and times
- **Seat Information**: seat numbers (if assigned)
- **External IDs**: For tracking in transport service

## Error Handling

### Local Creation Errors
- Database connectivity issues
- Order number generation conflicts
- Validation failures

### Transport Service Errors
- Network timeouts and connectivity issues
- Invalid schedule or dropoff IDs
- Insufficient availability
- Transport service maintenance

**If external submission fails:**
- Local order is marked as `FAILED`
- Error details are added to order notes
- Order remains in local system for retry/investigation

### Response Format
```json
{
  "statusCode": 400,
  "message": "Failed to send order to external system: Invalid schedule ID",
  "error": "Bad Request"
}
```

## Order Status Flow

1. **PENDING** - Order created locally, waiting for external submission
2. **CONFIRMED** - Successfully submitted to transport service
3. **FAILED** - External submission failed (order remains local)
4. **CANCELLED** - Order cancelled (locally or externally)
5. **COMPLETED** - Order completed/used

## Configuration

### Environment Variables
The system uses existing transport service configuration:

```bash
# Transport Service Configuration
EXTERNAL_BUS_API_BASE_URL=http://transport-service:3001
EXTERNAL_BUS_API_KEY=your-api-key-here
EXTERNAL_BUS_API_TIMEOUT=15000
EXTERNAL_BUS_API_RETRIES=3
```

### Database Schema

**bus_orders**: Stores order information with customer and payment details
**bus_tickets**: Stores individual tickets within orders

Both tables include fields for external system tracking via external_order_id and external_ticket_id.

## Testing

### Test Bus Order Creation
```bash
curl -X POST "http://localhost:3000/api/v1/bus-orders" \
  -H "Content-Type: application/json" \
  -d '{
    "system_id": "test-system",
    "payment_method": "Cash",
    "customer_name": "Test User",
    "customer_phone": "+84901234567",
    "customer_email": "test@example.com",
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

### Health Check
```bash
curl -X GET "http://localhost:3000/api/v1/bus-orders/admin/test"
```

## Monitoring and Logging

The system provides comprehensive logging:
- **Local Order Creation** tracking with order numbers
- **External Submission** with request/response logging
- **Update Process** when enhancing with external data
- **Error tracking** with detailed failure reasons
- **Performance metrics** via microservice client

All logs include both local order IDs and external order IDs for complete traceability.

## Security Considerations

- **Local-First Approach**: Orders always exist locally regardless of external status
- **Input Validation**: All requests validated using class-validator
- **Error Information**: Sensitive transport service details not exposed
- **Request Tracking**: All operations logged with unique request IDs
- **Rollback Safety**: Failed external submissions don't lose local data

## Benefits

- **Reliability**: Orders are never lost due to external service issues
- **Traceability**: Complete audit trail with local and external tracking
- **Performance**: Immediate local order creation with async external sync
- **Consistency**: Local numbering system independent of external service
- **Recovery**: Failed external submissions can be retried or investigated