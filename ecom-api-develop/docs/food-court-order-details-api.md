# Food Court Order Details API

## Overview

The Food Court Order Details API allows you to retrieve comprehensive information about multiple food court orders, including merchant details and food item information.

## Endpoint

**POST** `/v1/food-court/orders/details`

## Request

### Headers
- `Content-Type: application/json`

### Body
```json
{
  "order_ids": [
    "123e4567-e89b-12d3-a456-426614174000",
    "456e7890-e89b-12d3-a456-426614174001"
  ]
}
```

### Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `order_ids` | `string[]` | Yes | Array of food order UUIDs to retrieve details for |

### Validation Rules
- `order_ids` must be a non-empty array
- Each order ID must be a valid UUID v4 format

## Response

### Success Response (200 OK)
```json
{
  "orders": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "order_number": "FC-20240101-0001",
      "delivery_type": "table_delivery",
      "special_instructions": "Please make it less spicy",
      "total_amount": 250000,
      "status": "pending",
      "payment_status": "pending",
      "payment_method": "card",
      "ordered_at": "2024-01-01T10:00:00Z",
      "estimated_ready_at": "2024-01-01T10:30:00Z",
      "completed_at": null,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z",
      "food_court_table": {
        "id": "table-123",
        "table_number": "T-001"
      },
      "merchant_orders": [
        {
          "id": "merchant-order-123",
          "merchant_order_number": "M-123e4567-0001",
          "subtotal_amount": 125000,
          "status": "pending",
          "estimated_ready_at": "2024-01-01T10:30:00Z",
          "ready_at": null,
          "merchant": {
            "id": "merchant-123",
            "name": "Pho Saigon",
            "description": "Authentic Vietnamese cuisine with fresh ingredients",
            "cover_image": {
              "id": "image-123",
              "originalName": "pho-cover.jpg",
              "sizes": {
                "thumbnail": "https://example.com/images/pho-cover-thumb.jpg",
                "small": "https://example.com/images/pho-cover-small.jpg",
                "medium": "https://example.com/images/pho-cover-medium.jpg",
                "large": "https://example.com/images/pho-cover-large.jpg",
                "original": "https://example.com/images/pho-cover.jpg"
              },
              "uploadedAt": "2024-01-01T00:00:00Z"
            },
            "logo_image": null,
            "contact_phone": "+84901234567",
            "contact_email": "merchant@example.com",
            "operating_hours_start": "08:00:00",
            "operating_hours_end": "22:00:00"
          },
          "order_items": [
            {
              "id": "order-item-123",
              "quantity": 2,
              "unit_price": 85000,
              "total_price": 170000,
              "special_instructions": "Extra vegetables, no cilantro",
              "food_item": {
                "id": "food-item-123",
                "name": "Pho Bo",
                "description": "Traditional Vietnamese beef noodle soup",
                "price": 85000,
                "images": [
                  {
                    "id": "food-image-123",
                    "originalName": "pho-bo.jpg",
                    "sizes": {
                      "thumbnail": "https://example.com/images/pho-bo-thumb.jpg",
                      "small": "https://example.com/images/pho-bo-small.jpg",
                      "medium": "https://example.com/images/pho-bo-medium.jpg",
                      "large": "https://example.com/images/pho-bo-large.jpg",
                      "original": "https://example.com/images/pho-bo.jpg"
                    },
                    "uploadedAt": "2024-01-01T00:00:00Z"
                  }
                ],
                "preparation_time_minutes": 15,
                "food_category": {
                  "id": "category-123",
                  "name": "Vietnamese Cuisine"
                }
              }
            }
          ]
        }
      ]
    }
  ]
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Order IDs array cannot be empty",
  "error": "Bad Request"
}
```

#### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "No orders found with the provided IDs",
  "error": "Not Found"
}
```

## Data Structure

### Order Detail Object
- **id**: Unique identifier of the food order
- **order_number**: Human-readable order number (format: FC-YYYYMMDD-NNNN)
- **delivery_type**: Either "self_pickup" or "table_delivery"
- **special_instructions**: Optional special instructions for the entire order
- **total_amount**: Total amount in VND (Vietnamese Dong)
- **status**: Order status (pending, confirmed, preparing, ready, completed, cancelled)
- **payment_status**: Payment status (pending, paid, failed, refunded)
- **payment_method**: Payment method used (card, e_wallet, cash)
- **ordered_at**: When the order was placed
- **estimated_ready_at**: Estimated completion time
- **completed_at**: When the order was actually completed
- **food_court_table**: Table information (if delivery_type is table_delivery)
- **merchant_orders**: Array of merchant-specific orders

### Merchant Order Object
- **id**: Unique identifier of the merchant order
- **merchant_order_number**: Merchant-specific order number
- **subtotal_amount**: Subtotal for this merchant in VND
- **status**: Merchant order status
- **merchant**: Merchant information including images and contact details
- **order_items**: Array of food items ordered from this merchant

### Order Item Object
- **id**: Unique identifier of the order item
- **quantity**: Number of items ordered
- **unit_price**: Price per unit in VND
- **total_price**: Total price for this item (unit_price × quantity)
- **special_instructions**: Item-specific instructions
- **food_item**: Detailed food item information including images and category

## Usage Examples

### Get Details for Single Order
```bash
curl -X POST "http://localhost:3000/v1/food-court/orders/details" \
  -H "Content-Type: application/json" \
  -d '{
    "order_ids": ["123e4567-e89b-12d3-a456-426614174000"]
  }'
```

### Get Details for Multiple Orders
```bash
curl -X POST "http://localhost:3000/v1/food-court/orders/details" \
  -H "Content-Type: application/json" \
  -d '{
    "order_ids": [
      "123e4567-e89b-12d3-a456-426614174000",
      "456e7890-e89b-12d3-a456-426614174001",
      "789e0123-e89b-12d3-a456-426614174002"
    ]
  }'
```

## Notes

- The API returns orders in descending order by creation date (newest first)
- Merchant orders within each order are sorted by creation date (oldest first)
- Order items within each merchant order are sorted by creation date (oldest first)
- If an order ID doesn't exist, it will be silently ignored (no error thrown)
- The API will only throw a 404 error if none of the provided order IDs exist
- All monetary amounts are in Vietnamese Dong (VND)
- All timestamps are in ISO 8601 format with UTC timezone