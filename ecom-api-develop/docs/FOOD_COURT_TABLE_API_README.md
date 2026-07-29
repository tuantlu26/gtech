# Food Court Table Management API

This document describes the API endpoints for managing food court tables in the Sieu Booking API.

## Overview

The Food Court Table Management API provides CRUD operations for managing tables in a food court. Each table has a unique table number and QR code that customers can use to place orders.

## Entity Structure

### FoodCourtTable Entity

```typescript
{
  id: string;                    // UUID primary key
  table_number: string;          // Unique table identifier (e.g., "T-001")
  qr_code: string;              // Unique QR code for the table
  is_active: boolean;           // Whether the table is active for ordering
  created_at: Date;             // Creation timestamp
  updated_at: Date;             // Last update timestamp
  food_orders: FoodOrder[];     // Related food orders
}
```

## API Endpoints

### 1. Create Table

**POST** `/v1/food-court/tables`

Creates a new food court table.

#### Authentication
- Requires JWT token
- Bearer token in Authorization header

#### Request Body
```typescript
{
  table_number: string;    // Required, 1-50 characters, unique
  qr_code: string;        // Required, 1-255 characters, unique
  is_active?: boolean;    // Optional, defaults to true
}
```

#### Example Request
```json
{
  "table_number": "T-001",
  "qr_code": "QR-T001-XYZ123",
  "is_active": true
}
```

#### Response
- **201 Created**: Table created successfully
- **400 Bad Request**: Invalid data or table number/QR code already exists
- **401 Unauthorized**: Invalid or missing JWT token

#### Example Response
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "table_number": "T-001",
  "qr_code": "QR-T001-XYZ123",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### 2. Get All Tables

**GET** `/v1/food-court/tables`

Retrieves all tables with optional filtering.

#### Query Parameters
- `isActive` (optional): Filter by active status (true/false)

#### Example Requests
```
GET /v1/food-court/tables
GET /v1/food-court/tables?isActive=true
GET /v1/food-court/tables?isActive=false
```

#### Response
- **200 OK**: Tables retrieved successfully

#### Example Response
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "table_number": "T-001",
    "qr_code": "QR-T001-XYZ123",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  },
  {
    "id": "456e7890-e89b-12d3-a456-426614174001",
    "table_number": "T-002",
    "qr_code": "QR-T002-ABC456",
    "is_active": false,
    "created_at": "2024-01-01T01:00:00Z",
    "updated_at": "2024-01-01T02:00:00Z"
  }
]
```

### 3. Get Single Table

**GET** `/v1/food-court/tables/:tableId`

Retrieves information about a specific table by ID.

#### Path Parameters
- `tableId`: UUID of the table

#### Example Request
```
GET /v1/food-court/tables/123e4567-e89b-12d3-a456-426614174000
```

#### Response
- **200 OK**: Table information retrieved successfully
- **404 Not Found**: Table not found or inactive

#### Example Response
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "table_number": "T-001",
  "qr_code": "QR-T001-XYZ123",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### 4. Update Table

**PATCH** `/v1/food-court/tables/:tableId`

Updates table information.

#### Authentication
- Requires JWT token
- Bearer token in Authorization header

#### Path Parameters
- `tableId`: UUID of the table

#### Request Body
```typescript
{
  table_number?: string;    // Optional, 1-50 characters, must be unique
  qr_code?: string;        // Optional, 1-255 characters, must be unique
  is_active?: boolean;     // Optional
}
```

#### Example Request
```json
{
  "table_number": "T-001-UPDATED",
  "is_active": false
}
```

#### Response
- **200 OK**: Table updated successfully
- **400 Bad Request**: Invalid data or table number/QR code already exists
- **401 Unauthorized**: Invalid or missing JWT token
- **404 Not Found**: Table not found

#### Example Response
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "table_number": "T-001-UPDATED",
  "qr_code": "QR-T001-XYZ123",
  "is_active": false,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T03:00:00Z"
}
```

### 5. Delete Table

**DELETE** `/v1/food-court/tables/:tableId`

Soft deletes a table by setting `is_active` to false.

#### Authentication
- Requires JWT token
- Bearer token in Authorization header

#### Path Parameters
- `tableId`: UUID of the table

#### Example Request
```
DELETE /v1/food-court/tables/123e4567-e89b-12d3-a456-426614174000
```

#### Response
- **204 No Content**: Table deleted successfully
- **401 Unauthorized**: Invalid or missing JWT token
- **404 Not Found**: Table not found

### 6. Test Endpoint

**GET** `/v1/food-court/admin/tables/test`

Admin test endpoint to verify table CRUD operations are working.

#### Response
- **200 OK**: Test endpoint information

#### Example Response
```json
{
  "message": "Table CRUD endpoints are working!",
  "timestamp": "2024-01-01T00:00:00Z",
  "endpoints": {
    "create": "POST /food-court/tables",
    "list": "GET /food-court/tables",
    "get": "GET /food-court/tables/:tableId",
    "update": "PATCH /food-court/tables/:tableId",
    "delete": "DELETE /food-court/tables/:tableId"
  }
}
```

## Validation Rules

### Table Number
- Required for creation
- Must be 1-50 characters long
- Must be unique across all tables
- Cannot be empty or whitespace only

### QR Code
- Required for creation
- Must be 1-255 characters long
- Must be unique across all tables
- Cannot be empty or whitespace only

### Active Status
- Optional for creation (defaults to true)
- Must be a boolean value

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Table number already exists",
  "error": "Bad Request"
}
```

#### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Table not found",
  "error": "Not Found"
}
```

#### 422 Validation Error
```json
{
  "statusCode": 422,
  "message": [
    "table_number should not be empty",
    "table_number must be longer than or equal to 1 characters"
  ],
  "error": "Unprocessable Entity"
}
```

## Business Logic

### Table Creation
1. Validates input data using class-validator
2. Checks if table number already exists
3. Checks if QR code already exists
4. Creates new table with provided data
5. Returns created table with generated ID and timestamps

### Table Updates
1. Validates that table exists
2. If updating table_number, checks uniqueness
3. If updating qr_code, checks uniqueness
4. Updates only provided fields
5. Returns updated table

### Table Deletion
1. Validates that table exists
2. Performs soft delete by setting is_active to false
3. Preserves table data for historical purposes

## Integration with Food Orders

Tables are linked to food orders through the `food_court_table` relationship. When customers scan a QR code:

1. The QR code is used to identify the table
2. The table information is retrieved
3. Customers can browse merchants and place orders
4. Orders are associated with the specific table

## Testing

The API includes comprehensive unit tests covering:
- Table creation with validation
- Duplicate table number/QR code handling
- Table retrieval with filtering
- Table updates with validation
- Table deletion
- Error scenarios

Run tests with:
```bash
npm test -- --testPathPattern=food-court-table.spec.ts
```

## Security Considerations

- All write operations (CREATE, UPDATE, DELETE) require JWT authentication
- Read operations are public to allow QR code scanning
- Input validation prevents injection attacks
- Unique constraints prevent duplicate table numbers/QR codes
- Soft deletion preserves data integrity

## Future Enhancements

Potential improvements for the table management system:

1. **Table Status Tracking**: Add status field (available, occupied, cleaning, etc.)
2. **Table Capacity**: Add capacity field to track number of seats
3. **Location Information**: Add section/area information for large food courts
4. **QR Code Generation**: Automatic QR code generation service
5. **Table Reservations**: Integration with reservation system
6. **Analytics**: Table usage statistics and reporting
7. **Bulk Operations**: Bulk create/update/delete operations
8. **Table Groups**: Support for combining tables for larger parties