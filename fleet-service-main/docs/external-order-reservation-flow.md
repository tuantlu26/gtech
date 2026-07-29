# External Order with Reservation Flow

This document demonstrates how the enhanced external order API supports ticket reservations to prevent overbooking.

## Overview

External orders now **always** create tickets with `RESERVED` status that must be activated after successful payment. This prevents overbooking scenarios where multiple customers can select the same seats simultaneously.

## Key Changes

### 1. Enhanced External Order Creation

The `/api/v1/orders/external` endpoint now requires a `reservation_reference` and creates tickets with `RESERVED` status by default.

### 2. New Ticket Status Flow

```
RESERVED → ACTIVE (on payment success)
RESERVED → CANCELLED (on payment failure or timeout)
```

### 3. New Endpoints

- `POST /api/v1/orders/reservations/{reservationReference}/activate` - Activate reserved tickets after payment
- `POST /api/v1/orders/reservations/{reservationReference}/cancel` - Cancel reserved tickets

## API Usage Examples

### Step 1: Create External Order with Reservation

```bash
curl 'http://localhost:3000/api/v1/orders/external' \
  -H 'Accept: application/json, text/plain, */*' \
  -H 'x-api-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "system_id": "sieu-booking-api",
    "system_name": "Sieu Booking Platform",
    "reservation_reference": "RES-202512300001",
    "reservation_duration_minutes": 2,
    "customer_name": "Tuấn Anh",
    "customer_phone": "+84985507055",
    "customer_email": "anhtnt@gmail.com",
    "payment_method": "Cash",
    "tickets": [
      {
        "bus_schedule_id": "80ee0a8f-24bf-4ebc-b51d-108dddb7dc39",
        "dropoff_id": "a035c16d-d84d-47b3-8dec-69ba9c84b5c7",
        "departure_date": "2025-07-31",
        "quantity": 1
      }
    ]
  }'
```

### Step 2a: Activate Reserved Tickets (Payment Success)

```bash
curl -X POST 'http://localhost:3000/api/v1/orders/reservations/RES-202512300001/activate' \
  -H 'x-api-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json'
```

### Step 2b: Cancel Reserved Tickets (Payment Failed/Timeout)

```bash
curl -X POST 'http://localhost:3000/api/v1/orders/reservations/RES-202512300001/cancel' \
  -H 'x-api-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json'
```

## Integration Guide

### Required Changes in Sieu Booking API

1. **Order Creation Flow**
```javascript
// Generate unique reservation reference
const reservationReference = `RES-${Date.now()}${Math.random().toString(36).substr(2, 5)}`;

// Create order with reservation in fleet service
const fleetOrder = await fleetServiceClient.post('/api/v1/orders/external', {
  system_id: 'sieu-booking-api',
  system_name: 'Sieu Booking Platform',
  reservation_reference: reservationReference,
  reservation_duration_minutes: 2, // Match QR expiration
  ...orderData
});
```

2. **Payment Success Handler**
```javascript
// In BIDV webhook or test payment endpoint
if (paymentStatus === 'PAID') {
  await fleetServiceClient.post(
    `/api/v1/orders/reservations/${order.reservation_reference}/activate`
  );
  await this.updateOrderStatus(order.id, 'CONFIRMED');
}
```

3. **Payment Failure/QR Expiration Handler**
```javascript
// When payment fails or QR expires
if (paymentStatus === 'FAILED' || isQrExpired) {
  await fleetServiceClient.post(
    `/api/v1/orders/reservations/${order.reservation_reference}/cancel`
  );
  await this.updateOrderStatus(order.id, 'FAILED');
}
```

## Benefits

1. **Prevents Overbooking**: Tickets are reserved immediately
2. **Automatic Cleanup**: Expired reservations are cleaned up automatically
3. **Consistent Timing**: Reservation duration matches QR code expiration (2 minutes)
4. **Robust Error Handling**: Clear separation between reservation and activation phases
5. **System Integration**: Seamlessly integrates with existing payment flows

## Database Changes

### Order Entity
- `reservation_reference` (nullable string) - Links to reserved tickets
- `reservation_expires_at` (nullable timestamp) - When the reservation expires

### Fleet Ticket Entity (Already exists)
- `status` enum - Now includes 'reserved' status
- `reservation_reference` (nullable string) - Groups tickets by reservation
- `reserved_until` (nullable timestamp) - Individual ticket expiration

## Error Scenarios

### 1. Reservation Expired
```json
{
  "statusCode": 400,
  "message": "Reservation RES-202512300001 has expired"
}
```

### 2. No Reserved Tickets Found
```json
{
  "statusCode": 404,
  "message": "No reserved tickets found for reference: RES-202512300001"
}
```

### 3. Missing Reservation Reference
```json
{
  "statusCode": 400,
  "message": "reservation_reference should not be empty"
}
```