# Order Details API Enhancement

## Overview

The Order Details API (`GET /v1/orders/:id`) has been enhanced to include comprehensive information about fleet, departure data, drop-off data, and durations.

## Enhanced Data Structure

The API now returns the following additional information for each ticket in an order:

### Fleet Information
- **Fleet Details**: Complete fleet information including name, description, and policy
- **Bus Information**: Bus details including license plate, brand, model, type, and seat count
- **Access Path**: `order.tickets[].busSchedule.bus.fleet`

### Departure Data
- **Departure Place**: Complete departure location information
- **Departure Time**: Scheduled departure time
- **Access Path**: `order.tickets[].busSchedule.departure_place`

### Drop-off Data
- **Arrival Place**: Complete arrival location information
- **Location Name**: Specific drop-off location name
- **Duration**: Travel duration in minutes from departure to drop-off
- **Ticket Price**: Price for this specific drop-off location
- **Drop-off Order**: Sequence order of this stop
- **Access Path**: `order.tickets[].busDropoff.arrival_place`

### Duration Information
- **Duration Minutes**: Available in `order.tickets[].busDropoff.duration_minutes`
- **Calculated Arrival Time**: Automatically calculated based on departure time and duration
- **Calculated Arrival Date**: Automatically calculated arrival date

## Example Response Structure

```json
{
  "id": "order-uuid",
  "customer_name": "John Doe",
  "customer_phone": "+84901234567",
  "total_amount": 240000,
  "status": "Paid",
  "tickets": [
    {
      "id": "ticket-uuid",
      "ticket_number": "TKT-ABC123XYZ",
      "departure_date": "2024-12-25",
      "departure_time": "08:00:00",
      "arrival_time": "10:30:00",
      "arrival_date": "2024-12-25",
      "price": 120000,
      "busSchedule": {
        "id": "schedule-uuid",
        "departure_time": "08:00:00",
        "bus": {
          "id": "bus-uuid",
          "license_plate": "51F-123.45",
          "brand": "Hyundai",
          "model": "County",
          "bus_type": "chair",
          "seats": 45,
          "fleet": {
            "id": "fleet-uuid",
            "name": "Express Fleet",
            "description": "Premium express bus service",
            "policy": "# Fleet Policy\n\n## Rules\n- No smoking\n- Seatbelt required"
          }
        },
        "departure_place": {
          "id": 1,
          "name": "Ho Chi Minh City",
          "type": "city",
          "code": "HCM"
        }
      },
      "busDropoff": {
        "id": "dropoff-uuid",
        "location_name": "Central Bus Station",
        "duration_minutes": 150,
        "ticket_price": 120000,
        "dropoff_order": 1,
        "arrival_place": {
          "id": 2,
          "name": "Da Lat",
          "type": "city",
          "code": "DL"
        }
      }
    }
  ]
}
```

## Implementation Details

### Database Relations
The following relations are now loaded for complete data retrieval:
- `tickets`
- `tickets.busSchedule`
- `tickets.busSchedule.bus`
- `tickets.busSchedule.bus.fleet`
- `tickets.busSchedule.departure_place`
- `tickets.busDropoff`
- `tickets.busDropoff.arrival_place`

### Automatic Calculations
- **Arrival Time**: Calculated using `busDropoff.calculateArrivalTime()` method
- **Arrival Date**: Automatically computed based on departure date and duration
- **Duration**: Available directly from `busDropoff.duration_minutes`

## API Endpoints Affected

- `GET /v1/orders/:id` - Get single order details
- `GET /v1/orders` - Get all orders (also enhanced with same data)
- `POST /v1/orders` - Create order (returns enhanced data)
- `PATCH /v1/orders/:id` - Update order (returns enhanced data)

## Benefits

1. **Complete Journey Information**: Clients now have access to full journey details including fleet information
2. **Duration Data**: Travel duration is explicitly available for better user experience
3. **Fleet Details**: Users can see which fleet and specific bus they'll be traveling on
4. **Location Details**: Complete departure and arrival location information
5. **Consistent Data**: All order-related endpoints return the same comprehensive data structure

## Backward Compatibility

This enhancement is fully backward compatible. All existing fields remain unchanged, and only additional data has been added to the response structure.