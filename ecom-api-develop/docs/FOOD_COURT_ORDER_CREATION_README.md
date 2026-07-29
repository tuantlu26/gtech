# Food Court Order Creation Implementation

## Overview

This document describes the implementation of the food court order creation system in the SIEU Booking API. The system allows customers to place orders for food items from multiple merchants within a food court, supporting both table delivery and self-pickup options.

## Architecture

### Database Schema

The order system uses a hierarchical structure:

1. **FoodOrder** - Main order entity containing overall order information
2. **MerchantOrder** - Sub-orders for each merchant involved in the main order
3. **OrderItem** - Individual food items within each merchant order
4. **OrderStatusHistory** - Tracks status changes for orders

### Key Entities

#### FoodOrder
- `id`: UUID primary key
- `order_number`: Unique order identifier (format: FC-YYYYMMDD-NNNN)
- `delivery_type`: SELF_PICKUP or TABLE_DELIVERY
- `food_court_table_id`: Optional table reference for delivery orders
- `total_amount`: Total order value
- `status`: Order status (PENDING, CONFIRMED, PREPARING, READY, COMPLETED, CANCELLED)
- `payment_status`: Payment status (PENDING, PAID, FAILED, REFUNDED)
- `payment_method`: Payment method (CARD, E_WALLET, CASH)

#### MerchantOrder
- `id`: UUID primary key
- `food_order_id`: Reference to main order
- `merchant_id`: Reference to merchant
- `merchant_order_number`: Merchant-specific order number
- `subtotal_amount`: Subtotal for this merchant
- `status`: Merchant order status

#### OrderItem
- `id`: UUID primary key
- `merchant_order_id`: Reference to merchant order
- `food_item_id`: Reference to food item
- `quantity`: Number of items ordered
- `unit_price`: Price per item at time of order
- `total_price`: Total price for this line item
- `special_instructions`: Item-specific instructions

## API Endpoint

### Create Order
**POST** `/api/v1/food-court/orders`

#### Request Body
```json
{
  "delivery_type": "table_delivery" | "self_pickup",
  "food_court_table_id": "uuid", // Required for table_delivery
  "special_instructions": "string", // Optional
  "payment_method": "card" | "e_wallet" | "cash", // Optional
  "items": [
    {
      "food_item_id": "uuid",
      "quantity": number,
      "special_instructions": "string" // Optional
    }
  ]
}
```

#### Response
Returns the complete order with all relations:
```json
{
  "id": "uuid",
  "order_number": "FC-20240606-0001",
  "delivery_type": "table_delivery",
  "total_amount": 250000,
  "status": "pending",
  "payment_status": "pending",
  "food_court_table": {
    "id": "uuid",
    "table_number": "T-001"
  },
  "merchant_orders": [
    {
      "id": "uuid",
      "merchant_order_number": "M-12345678-abcd",
      "subtotal_amount": 125000,
      "status": "pending",
      "merchant": {
        "id": "uuid",
        "name": "Pho Saigon"
      },
      "order_items": [
        {
          "id": "uuid",
          "quantity": 2,
          "unit_price": 85000,
          "total_price": 170000,
          "food_item": {
            "id": "uuid",
            "name": "Pho Bo",
            "price": 85000
          }
        }
      ]
    }
  ],
  "status_history": [
    {
      "id": "uuid",
      "status": "pending",
      "notes": "Order created",
      "created_at": "2024-06-06T10:00:00Z"
    }
  ]
}
```

## Implementation Details

### Order Creation Flow

1. **Input Validation**
   - Validates that items array is not empty
   - For table delivery, validates table ID is provided and table exists
   - Validates all food items exist and are available

2. **Order Number Generation**
   - Format: `FC-YYYYMMDD-NNNN`
   - Automatically increments sequence number for each day

3. **Merchant Grouping**
   - Groups order items by merchant
   - Creates separate merchant orders for each merchant

4. **Price Calculation**
   - Calculates total amount across all items
   - Stores unit prices at time of order (price history)

5. **Database Transaction**
   - Creates main food order
   - Creates merchant orders for each merchant
   - Creates order items for each merchant order
   - Creates initial status history record

### Service Methods

#### `createOrder(createOrderDto: CreateFoodOrderDto): Promise<FoodOrder>`
Main method that orchestrates the order creation process.

#### `generateOrderNumber(): Promise<string>`
Generates unique order numbers with daily sequence.

#### `groupItemsByMerchant(orderItems, foodItems): Map<string, OrderItem[]>`
Groups order items by merchant for creating separate merchant orders.

#### `calculateTotalAmount(orderItems, foodItems): number`
Calculates the total order amount.

#### `createMerchantOrdersAndItems(foodOrder, merchantGroups, orderItems, foodItems): Promise<void>`
Creates merchant orders and their associated order items.

#### `createStatusHistory(foodOrderId, status, notes?, merchantOrderId?): Promise<void>`
Creates status history records for tracking order progress.

## Validation Rules

1. **Required Fields**
   - `delivery_type` must be specified
   - `items` array must contain at least one item
   - For table delivery, `food_court_table_id` is required

2. **Business Rules**
   - All food items must exist and be available
   - Table must exist and be active (for table delivery)
   - Quantities must be positive integers

3. **Data Integrity**
   - Unit prices are captured at order time
   - Order numbers are unique
   - Merchant order numbers are unique per merchant

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- **400 Bad Request**: Invalid input data, missing required fields, unavailable items
- **404 Not Found**: Table not found, food items not found
- **500 Internal Server Error**: Database errors, system failures

## Testing

### Unit Tests
Located in `src/food-court/food-court.service.spec.ts`:
- Tests validation logic
- Tests error scenarios
- Mocks database dependencies

### Integration Testing
Use the provided test script or manual API calls:

```bash
# Test validation - should return 400
curl -X POST http://localhost:3000/api/v1/food-court/orders \
  -H "Content-Type: application/json" \
  -d '{"delivery_type": "self_pickup", "items": []}'

# Test missing table ID - should return 400
curl -X POST http://localhost:3000/api/v1/food-court/orders \
  -H "Content-Type: application/json" \
  -d '{"delivery_type": "table_delivery", "items": [{"food_item_id": "uuid", "quantity": 1}]}'
```

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for order status updates
2. **Payment Integration**: Integration with payment gateways
3. **Inventory Management**: Real-time inventory checking
4. **Order Scheduling**: Support for scheduled orders
5. **Loyalty Programs**: Integration with customer loyalty systems
6. **Analytics**: Order analytics and reporting
7. **Multi-language Support**: Internationalization for order data

## Dependencies

- **TypeORM**: Database ORM for entity management
- **NestJS**: Framework for API structure
- **class-validator**: Input validation
- **UUID**: Unique identifier generation

## Configuration

Ensure the following entities are registered in the `FoodCourtModule`:
- `FoodOrder`
- `MerchantOrder`
- `OrderItem`
- `OrderStatusHistory`
- `FoodCourtTable`
- `FoodItem`
- `Merchant`

## Security Considerations

1. **Input Validation**: All inputs are validated using DTOs and class-validator
2. **SQL Injection Prevention**: TypeORM query builder prevents SQL injection
3. **Authorization**: Consider adding JWT authentication for order creation
4. **Rate Limiting**: Implement rate limiting to prevent abuse
5. **Data Privacy**: Ensure customer data is handled according to privacy regulations