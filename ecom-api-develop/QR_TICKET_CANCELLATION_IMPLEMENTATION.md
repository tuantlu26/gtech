# QR Code Expiration Ticket Cancellation Implementation

## Overview

This document summarizes the implementation of automatic ticket/order item cancellation when QR codes expire. When a QR code expires, the system now automatically marks all associated tickets (for bus orders) or merchant orders (for food orders) as cancelled, ensuring data consistency and preventing invalid ticketing.

## Problem Statement

Previously, when QR codes expired, only the order status was updated to FAILED/CANCELLED, but associated tickets remained in their original status. This could lead to:

- **Data inconsistency**: Orders marked as failed but tickets still showing as active
- **Invalid tickets**: Tickets that could potentially be used despite the parent order failing
- **Poor user experience**: Unclear ticket status after QR expiration

## Solution Implementation

### 1. Bus Order Ticket Cancellation

#### Enhanced `markOrderAsFailed` Method
**File:** `src/booking/services/bus-order.service.ts`

```typescript
/**
 * Mark order as failed with reason and cancel all associated tickets
 */
async markOrderAsFailed(orderId: string, reason: string): Promise<void> {
  const order = await this.busOrderRepository.findOne({
    where: { id: orderId },
    relations: ['tickets'],
  });

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  await this.busOrderRepository.update(orderId, {
    status: BusOrderStatus.FAILED,
    notes: `${order.notes || ''} - Order failed: ${reason}`,
  });

  // Cancel all associated tickets when order fails
  await this.cancelAllTicketsForOrder(orderId, reason);

  this.logger.log('Order marked as failed and tickets cancelled', {
    orderId,
    reason,
    originalStatus: order.status,
    ticketCount: order.tickets?.length || 0,
  });
}
```

#### New `cancelAllTicketsForOrder` Method
```typescript
/**
 * Cancel all tickets for an order
 */
async cancelAllTicketsForOrder(
  orderId: string,
  reason: string,
): Promise<void> {
  this.logger.log('Cancelling all tickets for order', {
    orderId,
    reason,
  });

  const result = await this.busTicketRepository.update(
    { bus_order_id: orderId },
    {
      status: TicketStatus.CANCELLED,
    },
  );

  this.logger.log('Tickets cancelled successfully', {
    orderId,
    ticketsCancelled: result.affected,
    reason,
  });
}
```

### 2. Food Order Merchant Order Cancellation

#### Enhanced `markOrderAsCancelled` Method
**File:** `src/food-court/food-court.service.ts`

```typescript
/**
 * Mark order as cancelled with reason and cancel all associated merchant orders
 */
async markOrderAsCancelled(orderId: string, reason: string): Promise<void> {
  const order = await this.orderRepository.findOne({
    where: { id: orderId },
    relations: ['merchant_orders'],
  });

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  await this.orderRepository.update(orderId, {
    status: OrderStatus.CANCELLED,
    special_instructions: `${order.special_instructions || ''} - Order cancelled: ${reason}`,
  });

  // Cancel all associated merchant orders
  await this.cancelAllMerchantOrdersForOrder(orderId, reason);

  console.log(
    'Food order marked as cancelled and merchant orders cancelled',
    {
      orderId,
      reason,
      originalStatus: order.status,
      merchantOrderCount: order.merchant_orders?.length || 0,
    },
  );
}
```

#### New `cancelAllMerchantOrdersForOrder` Method
```typescript
/**
 * Cancel all merchant orders for a food order
 */
async cancelAllMerchantOrdersForOrder(
  orderId: string,
  reason: string,
): Promise<void> {
  console.log('Cancelling all merchant orders for food order', {
    orderId,
    reason,
  });

  const result = await this.merchantOrderRepository.update(
    { food_order_id: orderId },
    { status: OrderStatus.CANCELLED },
  );

  // Create status history for the cancellation
  await this.createStatusHistory(
    orderId,
    'cancelled',
    `All merchant orders cancelled: ${reason}`,
  );

  console.log('Merchant orders cancelled successfully', {
    orderId,
    merchantOrdersCancelled: result.affected,
    reason,
  });
}
```

### 3. Webhook Service Updates

#### Bus Order QR Expiration Handling
**File:** `src/bidv-webhook-logs/bidv-webhook-logs.service.ts`

```typescript
// Check if QR code has expired
if (isQrCodeExpired(busOrder.qr_code_expires_at)) {
  // Mark order as failed due to QR expiration
  await this.busOrdersRepo.update(busOrder.id, {
    status: BusOrderStatus.FAILED,
    notes: `${busOrder.notes || ''} - Payment failed: QR code expired at ${busOrder.qr_code_expires_at?.toISOString()}`,
  });

  // Cancel all tickets for the expired order
  const ticketUpdateResult = await this.busTicketsRepo.update(
    { bus_order_id: busOrder.id },
    { status: TicketStatus.CANCELLED },
  );

  this.logger.warn(
    'Payment attempted on expired QR code - Order marked as failed and tickets cancelled',
    {
      orderId: busOrder.id,
      customerId: body.customer_id,
      expiredAt: busOrder.qr_code_expires_at?.toISOString(),
      attemptedAt: new Date().toISOString(),
      ticketsCancelled: ticketUpdateResult.affected,
    },
  );

  return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
}
```

#### Food Order QR Expiration Handling
```typescript
// Check if QR code has expired
if (isQrCodeExpired(foodOrder.qr_code_expires_at)) {
  // Mark order as cancelled due to QR expiration
  await this.foodOrdersRepo.update(foodOrder.id, {
    status: OrderStatus.CANCELLED,
    special_instructions: `${foodOrder.special_instructions || ''} - Payment failed: QR code expired at ${foodOrder.qr_code_expires_at?.toISOString()}`,
  });

  // Cancel all merchant orders for the expired food order
  const merchantOrderUpdateResult = await this.merchantOrdersRepo.update(
    { food_order_id: foodOrder.id },
    { status: OrderStatus.CANCELLED },
  );

  this.logger.warn(
    'Payment attempted on expired QR code - Food order marked as cancelled and merchant orders cancelled',
    {
      orderId: foodOrder.id,
      customerId: body.customer_id,
      expiredAt: foodOrder.qr_code_expires_at?.toISOString(),
      attemptedAt: new Date().toISOString(),
      merchantOrdersCancelled: merchantOrderUpdateResult.affected,
    },
  );

  return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
}
```

## Integration Points

### 1. QR Status Endpoints
The existing QR status check endpoints automatically use the updated `markOrderAsFailed` and `markOrderAsCancelled` methods, so they now automatically cancel tickets/merchant orders when QR codes expire.

**Bus Order QR Status:** `/api/v1/orders/{id}/qr-status`
**Food Order QR Status:** `/api/v1/food-court/orders/{id}/qr-status`

### 2. Payment Webhook Processing
When payment attempts are made on expired QR codes, the webhook processor automatically cancels all associated tickets/merchant orders in addition to marking the order as failed/cancelled.

### 3. Background Job Compatibility
If background jobs are implemented to automatically expire orders, they will also benefit from this functionality by calling the existing service methods.

## Status Flow

### Bus Orders
1. **QR Expires** → **Order Status: FAILED** → **All Tickets: CANCELLED**
2. **Payment Attempt on Expired QR** → **Order Status: FAILED** → **All Tickets: CANCELLED** → **Return QR_CODE_EXPIRED**

### Food Orders
1. **QR Expires** → **Order Status: CANCELLED** → **All Merchant Orders: CANCELLED**
2. **Payment Attempt on Expired QR** → **Order Status: CANCELLED** → **All Merchant Orders: CANCELLED** → **Return QR_CODE_EXPIRED**

## Logging and Monitoring

The implementation includes comprehensive logging at each step:

### Bus Orders
- Order failure with ticket count
- Individual ticket cancellation results
- QR expiration webhook attempts with ticket cancellation counts

### Food Orders
- Order cancellation with merchant order count
- Individual merchant order cancellation results
- QR expiration webhook attempts with merchant order cancellation counts
- Status history entries for audit trail

## Testing Implementation

### Unit Tests Added
**File:** `src/booking/services/bus-order-qr-expiration.service.spec.ts`

- ✅ `markOrderAsFailed` with ticket cancellation
- ✅ `cancelAllTicketsForOrder` functionality
- ✅ Logging verification
- ✅ Edge cases (orders with no tickets)

### Test Coverage
- **Order failure scenarios**
- **Ticket cancellation verification**
- **Logging accuracy**
- **Repository interaction verification**
- **Error handling**

## Database Changes

### Bus Tickets
- Status updated to `CANCELLED` when parent order fails due to QR expiration
- Existing `TicketStatus` enum already includes `CANCELLED` state

### Merchant Orders
- Status updated to `CANCELLED` when parent food order is cancelled due to QR expiration
- Existing `OrderStatus` enum already includes `CANCELLED` state

## Benefits

1. **Data Consistency**: Orders and their associated items maintain consistent states
2. **Clear User Experience**: Expired orders result in clearly cancelled tickets/items
3. **Audit Trail**: Comprehensive logging for debugging and monitoring
4. **Automatic Cleanup**: No manual intervention required for expired orders
5. **Backward Compatibility**: Existing endpoints automatically benefit from the enhancement

## API Response Updates

### QR Status Responses
When QR codes expire, the responses now reflect that all associated tickets/merchant orders have been cancelled:

```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000",
  "isExpired": true,
  "remainingTimeSeconds": 0,
  "expiresAt": "2024-01-01T00:01:00Z",
  "orderStatus": "failed", // or "cancelled" for food orders
  "message": "QR code has expired. Order has been marked as failed and all tickets cancelled. Please create a new order."
}
```

### Webhook Responses
Payment attempts on expired QR codes return `QR_CODE_EXPIRED` with all tickets/merchant orders automatically cancelled.

## Future Enhancements

1. **Email Notifications**: Notify customers when tickets are cancelled due to QR expiration
2. **Refund Processing**: Automatic refund initiation for cancelled orders
3. **Analytics**: Track QR expiration rates and ticket cancellation patterns
4. **Grace Period**: Optional grace period before ticket cancellation

## Conclusion

The QR code expiration ticket cancellation feature ensures complete data consistency when QR codes expire. The implementation is backward-compatible, comprehensive, and maintains full audit trails for monitoring and debugging purposes.