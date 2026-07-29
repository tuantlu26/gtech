# Ticket API Documentation

## Overview

The Ticket API provides comprehensive access to ticket information with role-based access control and advanced filtering capabilities. This API allows administrators, managers, and retailers to retrieve ticket data according to their permission levels.

## Authentication

All endpoints require authentication via JWT token. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Access Control

### Admin & Manager
- **Full Access**: Can view all tickets in the system
- **No Restrictions**: Can access tickets from any fleet
- **All Operations**: Can update any ticket

### Retailer
- **Limited Access**: Can only view tickets from fleets they are assigned to
- **Fleet Restrictions**: Cannot access tickets from other fleets
- **Update Permissions**: Can only update tickets from their assigned fleets

### Other Roles
- **No Access**: Cannot access ticket endpoints

## Endpoints

### GET /tickets

Retrieve all tickets with filtering and pagination.

#### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `status` | enum | Filter by ticket status | `active`, `cancelled`, `used` |
| `sale_channel` | enum | Filter by payment method | `online`, `counter` |
| `created_at_start` | date | Start date for creation filter | `2024-01-01` |
| `created_at_end` | date | End date for creation filter | `2024-12-31` |
| `ticket_number` | string | Search by ticket number | `TKT-ABC12345` |
| `customer_name` | string | Search by customer name (partial) | `John Doe` |
| `customer_phone` | string | Search by customer phone | `0901234567` |
| `customer_email` | string | Search by customer email | `customer@example.com` |
| `search` | string | General search across all fields | `John` |
| `fleet_id` | uuid | Filter by specific fleet | `123e4567-e89b-...` |
| `issued_by_employee_id` | uuid | Filter by tickets issued by specific employee | `123e4567-e89b-...` |
| `page` | number | Page number (default: 1) | `1` |
| `limit` | number | Items per page (default: 20, max: 100) | `20` |
| `sort_by` | string | Sort field (default: created_at) | `created_at`, `price`, `status` |
| `sort_order` | string | Sort order (default: DESC) | `ASC`, `DESC` |

#### Response

```json
{
  "tickets": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "ticket_number": "TKT-ABC12345",
      "customer_name": "John Doe",
      "customer_phone": "0901234567",
      "customer_email": "john@example.com",
      "price": 150000,
      "status": "active",
      "sale_channel": "online",
      "departure_date": "2024-12-26",
      "departure_time": "08:00:00",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z",
      "bus_schedule": {
        "id": "schedule-id",
        "bus": {
          "id": "bus-id",
          "fleet": {
            "id": "fleet-id",
            "name": "Fleet A"
          }
        },
        "departure_place": {
          "id": 1,
          "name": "Ho Chi Minh City"
        }
      },
      "dropoff": {
        "id": "dropoff-id",
        "arrival_place": {
          "id": 2,
          "name": "Can Tho"
        }
      }
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8
}
```

### GET /tickets/:id

Retrieve a specific ticket by ID.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | uuid | Ticket ID |

#### Response

Returns a single ticket object with the same structure as in the list response.

### PATCH /tickets/:id

Update a ticket's information.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | uuid | Ticket ID |

#### Request Body

```json
{
  "customer_name": "Updated Name",
  "customer_phone": "0901234568",
  "customer_email": "updated@example.com",
  "status": "cancelled",
  "notes": "Updated notes"
}
```

#### Response

Returns the updated ticket object.

### GET /tickets/test/admin

Admin test endpoint for smoke testing.

**Access**: Admin only

#### Response

```json
{
  "message": "Ticket module admin test successful",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Usage Examples

### 1. Get all active tickets (Admin/Manager)

```bash
curl -X GET "http://localhost:3000/tickets?status=active&page=1&limit=20" \
  -H "Authorization: Bearer <token>"
```

### 2. Search tickets by customer name (Retailer)

```bash
curl -X GET "http://localhost:3000/tickets?customer_name=John&fleet_id=my-fleet-id" \
  -H "Authorization: Bearer <token>"
```

### 3. Filter tickets by date range and payment method

```bash
curl -X GET "http://localhost:3000/tickets?created_at_start=2024-01-01&created_at_end=2024-01-31&sale_channel=online" \
  -H "Authorization: Bearer <token>"
```

### 4. General search across all customer fields

```bash
curl -X GET "http://localhost:3000/tickets?search=0901234567" \
  -H "Authorization: Bearer <token>"
```

### 5. Filter tickets by who issued them (retailer filtering)

```bash
curl -X GET "http://localhost:3000/tickets?issued_by_employee_id=123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer <token>"
```

### 6. Update ticket status

```bash
curl -X PATCH "http://localhost:3000/tickets/123e4567-e89b-12d3-a456-426614174000" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "cancelled", "notes": "Customer requested cancellation"}'
```

## Error Responses

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Access denied to this fleet"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Ticket with ID 123e4567-e89b-12d3-a456-426614174000 not found"
}
```

## Best Practices

1. **Pagination**: Always use pagination for large datasets by setting appropriate `page` and `limit` parameters.

2. **Filtering**: Use specific filters rather than general search when possible for better performance.

3. **Role-based Access**: Retailers should always include `fleet_id` parameter to ensure they're accessing their assigned fleets.

4. **Date Filtering**: Use `created_at_start` and `created_at_end` for date range filtering instead of exact date matching.

5. **Search Optimization**: Use specific field searches (`customer_name`, `customer_phone`, etc.) when you know the field, rather than the general `search` parameter.

## Performance Considerations

- The API includes database indexes on frequently queried fields
- Pagination is enforced with a maximum limit of 100 items per page
- Complex queries with multiple filters are optimized using query builders
- Role-based filtering is applied at the database level for security and performance

## Security Features

- JWT authentication required for all endpoints
- Role-based access control enforced at the service level
- Fleet-level data isolation for retailers
- Input validation on all query parameters
- SQL injection protection through parameterized queries