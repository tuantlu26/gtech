# QR Code Expiration Implementation

## Overview

This document describes the implementation of QR code expiration functionality for both bus booking and food court ordering systems in the SIEU Booking API. The feature ensures payment security by automatically expiring QR codes after 2 minutes from generation. When a QR code expires, any payment attempts will be rejected and the order will be marked as failed.

## Problem Statement

Previously, QR codes generated for payments had no expiration mechanism, which could lead to:
- **Security risks**: QR codes could be used indefinitely
- **Stale payments**: Customers might attempt payments on old orders
- **System confusion**: Multiple QR codes for the same order without clear validity status

## Solution Overview

The QR code expiration system introduces:
1. **Automatic expiration**: QR codes expire 2 minutes after generation
2. **Expiration tracking**: Database fields to track QR code validity
3. **Payment rejection**: Expired QR codes result in payment rejection
4. **Order failure**: Orders with expired QR codes are marked as failed
5. **No ticket issuance**: Failed orders do not issue tickets

## Business Logic

When a QR code expires:
1. **Payment attempts are rejected** with error code indicating expiration
2. **Order status is updated to FAILED**
3. **Payment status remains PENDING** (since payment was never completed)
4. **No tickets are issued**
5. **Customer must create a new order** if they still want to proceed

## Architecture

### Database Changes

#### Bus Orders Table
```sql
ALTER TABLE "bus_orders" ADD "qr_code_expires_at" TIMESTAMP NULL;
```

#### Food Orders Table
```sql
ALTER TABLE "food_orders" ADD "qr_code_expires_at" TIMESTAMP NULL;
```

### Entity Updates

#### BusOrder Entity
```typescript
@Column({ type: 'timestamp', nullable: true })
@ApiProperty({
  example: '2024-01-01T00:02:00Z',
  description: 'When the QR code expires (2 minutes from creation)',
})
qr_code_expires_at?: Date;
```

#### FoodOrder Entity
```typescript
@Column({ type: 'timestamp', nullable: true })
@ApiProperty({
  example: '2024-01-01T00:02:00Z',
  description: 'When the QR code expires (2 minutes from creation)',
})
qr_code_expires_at?: Date;
```

### Utility Functions

#### QR Expiration Utils (`src/shared/utils/qr-expiration.utils.ts`)

```typescript
/**
 * Generate QR code expiration time (2 minutes from now)
 */
export function generateQrExpirationTime(): Date {
  const now = new Date();
  return new Date(now.getTime() + 120 * 1000); // 2 minutes = 120 seconds * 1000 ms
}

/**
 * Check if QR code has expired
 */
export function isQrCodeExpired(expirationTime?: Date): boolean {
  if (!expirationTime) {
    return false; // Backwards compatibility
  }
  return new Date() > expirationTime;
}

/**
 * Get remaining time until QR code expires (in seconds)
 */
export function getQrRemainingTime(expirationTime?: Date): number {
  if (!expirationTime) {
    return 0;
  }
  const remainingMs = expirationTime.getTime() - new Date().getTime();
  return Math.max(0, Math.floor(remainingMs / 1000));
}
```

## Implementation Details

### 1. QR Code Generation

When creating orders, the system now:
1. Generates QR code via BIDV OpenAPI
2. Sets expiration time to 2 minutes from creation
3. Stores both QR data and expiration time in database

#### Bus Order Creation
```typescript
const paymentData = await this.bidvOpenApiService.generateQrCode(body);
const qrExpirationTime = generateQrExpirationTime();

await this.busOrderRepository.update(localOrder.id, {
  payment_response_data: paymentData,
  customer_id: customerId,
  qr_code_expires_at: qrExpirationTime,
});
```

#### Food Order Creation
```typescript
const paymentResponeData = await this.bidvOpenApiService.generateQrCode(bodyGenerateQr);
const qrExpirationTime = generateQrExpirationTime();

const foodOrder = this.orderRepository.create({
  // ... other fields
  payment_response_data: paymentResponeData,
  customer_id: customerId,
  qr_code_expires_at: qrExpirationTime,
});
```

### 2. Payment Webhook Validation with Order Failure

The webhook processing now validates QR code expiration and marks orders as failed:

```typescript
async payBill(url: string, headers: unknown, body: BidvWebhookPayBillDto) {
  try {
    // ... existing code until order finding ...

    switch (true) {
      case !!busOrder:
        if (busOrder.payment_status !== PaymentStatus.PENDING)
          return BIDV_WEBHOOK_RESPONSE.ORDER_PAID;

        // Check if QR code has expired
        if (isQrCodeExpired(busOrder.qr_code_expires_at)) {
          // Mark order as failed due to QR expiration
          await this.busOrdersRepo.update(busOrder.id, {
            status: BusOrderStatus.FAILED,
            notes: `${busOrder.notes || ''} - Payment failed: QR code expired at ${busOrder.qr_code_expires_at?.toISOString()}`,
          });

          this.logger.warn('Payment attempted on expired QR code - Order marked as failed', {
            orderId: busOrder.id,
            customerId: body.customer_id,
            expiredAt: busOrder.qr_code_expires_at?.toISOString(),
            attemptedAt: new Date().toISOString(),
          });

          return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
        }

        return this.handleOrderBus(busOrder, body);

      case !!foodOrder:
        if (foodOrder.payment_status !== PaymentStatus.PENDING)
          return BIDV_WEBHOOK_RESPONSE.ORDER_PAID;

        // Check if QR code has expired
        if (isQrCodeExpired(foodOrder.qr_code_expires_at)) {
          // Mark order as failed due to QR expiration
          await this.foodOrdersRepo.update(foodOrder.id, {
            status: OrderStatus.FAILED,
            notes: `${foodOrder.notes || ''} - Payment failed: QR code expired at ${foodOrder.qr_code_expires_at?.toISOString()}`,
          });

          this.logger.warn('Payment attempted on expired QR code - Order marked as failed', {
            orderId: foodOrder.id,
            customerId: body.customer_id,
            expiredAt: foodOrder.qr_code_expires_at?.toISOString(),
            attemptedAt: new Date().toISOString(),
          });

          return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
        }

        return this.handleOrderFood(foodOrder, body);

      default:
        return BIDV_WEBHOOK_RESPONSE.CUSTOMER_NOT_FOUND;
    }
  } catch (error) {
    throw error;
  }
}
```

### 3. Background Job for Automatic Order Expiration (Optional)

You may want to implement a background job to automatically mark orders as failed when QR codes expire, rather than waiting for payment attempts:

```typescript
// src/shared/services/qr-expiration.service.ts
@Injectable()
export class QrExpirationService {
  constructor(
    @InjectRepository(BusOrder)
    private readonly busOrderRepository: Repository<BusOrder>,
    @InjectRepository(FoodOrder)
    private readonly foodOrderRepository: Repository<FoodOrder>,
    private readonly logger: Logger,
  ) {}

  @Cron('0 * * * * *') // Run every minute
  async expireOrders(): Promise<void> {
    const now = new Date();

    try {
      // Expire bus orders
      const expiredBusOrders = await this.busOrderRepository.update(
        {
          status: BusOrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: LessThan(now),
        },
        {
          status: BusOrderStatus.FAILED,
          notes: Raw(() => `CONCAT(COALESCE(notes, ''), ' - Order automatically failed: QR code expired at ', qr_code_expires_at)`),
        }
      );

      // Expire food orders
      const expiredFoodOrders = await this.foodOrderRepository.update(
        {
          status: OrderStatus.PENDING,
          payment_status: PaymentStatus.PENDING,
          qr_code_expires_at: LessThan(now),
        },
        {
          status: OrderStatus.FAILED,
          notes: Raw(() => `CONCAT(COALESCE(notes, ''), ' - Order automatically failed: QR code expired at ', qr_code_expires_at)`),
        }
      );

      if (expiredBusOrders.affected > 0 || expiredFoodOrders.affected > 0) {
        this.logger.log('Automatically expired orders', {
          expiredBusOrders: expiredBusOrders.affected,
          expiredFoodOrders: expiredFoodOrders.affected,
          timestamp: now.toISOString(),
        });
      }
    } catch (error) {
      this.logger.error('Failed to expire orders automatically', {
        error: error.message,
        timestamp: now.toISOString(),
      });
    }
  }
}
```

## API Endpoints

### Check QR Code Status

**GET** `/api/v1/bus-orders/{id}/qr-status`

Checks if QR code is still valid and returns remaining time.

**Response:**
```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000",
  "isExpired": false,
  "remainingTimeSeconds": 45,
  "expiresAt": "2024-01-01T00:01:00Z",
  "orderStatus": "pending"
}
```

**Response when expired:**
```json
{
  "orderId": "123e4567-e89b-12d3-a456-426614174000",
  "isExpired": true,
  "remainingTimeSeconds": 0,
  "expiresAt": "2024-01-01T00:01:00Z",
  "orderStatus": "failed",
  "message": "QR code has expired. Order has been marked as failed. Please create a new order."
}
```

### Implementation for QR Status Check

```typescript
@Get(':id/qr-status')
@ApiOperation({
  summary: 'Check QR code status',
  description: 'Check if QR code is still valid and get remaining time',
})
async getQrStatus(@Param('id') id: string) {
  const order = await this.busOrderService.findOne(id);

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  const isExpired = isQrCodeExpired(order.qr_code_expires_at);
  const remainingTime = getQrRemainingTime(order.qr_code_expires_at);

  // If QR is expired but order is still pending, mark it as failed
  if (isExpired && order.status === BusOrderStatus.PENDING && order.payment_status === PaymentStatus.PENDING) {
    await this.busOrderService.markOrderAsFailed(id, 'QR code expired');
    order.status = BusOrderStatus.FAILED;
  }

  return {
    orderId: id,
    isExpired,
    remainingTimeSeconds: remainingTime,
    expiresAt: order.qr_code_expires_at,
    orderStatus: order.status.toLowerCase(),
    ...(isExpired && { message: 'QR code has expired. Order has been marked as failed. Please create a new order.' }),
  };
}
```

### Mark Order as Failed Service Method

```typescript
// In BusOrderService
async markOrderAsFailed(orderId: string, reason: string): Promise<void> {
  const order = await this.busOrderRepository.findOne({
    where: { id: orderId },
  });

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  await this.busOrderRepository.update(orderId, {
    status: BusOrderStatus.FAILED,
    notes: `${order.notes || ''} - Order failed: ${reason}`,
  });

  this.logger.log('Order marked as failed', {
    orderId,
    reason,
    originalStatus: order.status,
  });
}
```

## Response DTO Updates

### BusOrderResponseDto
```typescript
export class BusOrderResponseDto {
  // ... existing fields ...

  @ApiProperty({
    example: '2024-01-01T00:01:00Z',
    description: 'When the QR code expires',
    required: false,
  })
  qr_code_expires_at?: Date;

  @ApiProperty({
    example: 45,
    description: 'Remaining time in seconds until QR expires',
    required: false,
  })
  qr_remaining_time_seconds?: number;

  @ApiProperty({
    example: false,
    description: 'Whether the QR code has expired',
    required: false,
  })
  is_qr_expired?: boolean;
}
```

## Webhook Response Updates

### New Webhook Response Code
```typescript
export const BIDV_WEBHOOK_RESPONSE = {
  // ... existing responses ...
  QR_CODE_EXPIRED: {
    code: '97',
    message: 'QR code has expired - Order marked as failed',
  },
};
```

## Frontend Integration

### 1. QR Code Display with Countdown

When displaying QR codes, the frontend should:
1. Show remaining time countdown
2. Automatically check status periodically
3. Handle expiration gracefully by showing failure message

```javascript
// Example frontend implementation
let countdownInterval;

function displayQrCode(orderData) {
  const qrContainer = document.getElementById('qr-container');
  const countdownElement = document.getElementById('countdown');

  // Display QR code
  qrContainer.innerHTML = `<img src="${orderData.payment_response_data.vietQRImage}" />`;

  // Start countdown
  startCountdown(orderData.qr_remaining_time_seconds);

  // Start status polling
  startStatusPolling(orderData.id);
}

function startCountdown(remainingSeconds) {
  let timeLeft = remainingSeconds;

  countdownInterval = setInterval(() => {
    if (timeLeft <= 0) {
      handleQrExpiration();
      clearInterval(countdownInterval);
      return;
    }

    document.getElementById('countdown').textContent = `${timeLeft}s remaining`;
    timeLeft--;
  }, 1000);
}

function startStatusPolling(orderId) {
  const pollInterval = setInterval(async () => {
    try {
      const response = await fetch(`/api/v1/bus-orders/${orderId}/qr-status`);
      const status = await response.json();

      if (status.isExpired || status.orderStatus === 'failed') {
        handleQrExpiration();
        clearInterval(pollInterval);
        clearInterval(countdownInterval);
      }
    } catch (error) {
      console.error('Failed to check QR status:', error);
    }
  }, 10000); // Check every 10 seconds
}

function handleQrExpiration() {
  document.getElementById('qr-container').innerHTML = `
    <div class="expired-message">
      <h3>QR Code Expired</h3>
      <p>This order has been cancelled due to QR code expiration.</p>
      <p>Please create a new order to continue.</p>
      <button onclick="redirectToNewOrder()">Create New Order</button>
    </div>
  `;
}

function redirectToNewOrder() {
  window.location.href = '/booking/new';
}
```

### 2. Error Handling for Payment Attempts

```javascript
// Handle payment webhook responses
function handlePaymentResponse(response) {
  if (response.code === '97') {
    showMessage('Payment failed: QR code has expired. The order has been cancelled. Please create a new order.');
    redirectToNewOrder();
  } else if (response.code === '00') {
    showMessage('Payment successful!');
    redirectToOrderConfirmation();
  } else {
    showMessage('Payment failed. Please try again.');
  }
}
```

## Testing

### Unit Tests

```typescript
describe('QR Expiration Logic', () => {
  it('should mark order as failed when QR expires during payment', async () => {
    // Arrange
    const order = await createTestOrder();
    const expiredTime = new Date(Date.now() - 10000); // 10 seconds ago
    await updateOrderQrExpiration(order.id, expiredTime);

    // Act
    const result = await webhookService.payBill('test-url', {}, {
      customer_id: order.customer_id,
      checksum: 'valid-checksum'
    });

    // Assert
    expect(result.code).toBe('97');
    const updatedOrder = await findOrder(order.id);
    expect(updatedOrder.status).toBe(BusOrderStatus.FAILED);
    expect(updatedOrder.notes).toContain('QR code expired');
  });

  it('should not issue tickets for failed orders', async () => {
    // Test that orders with FAILED status don't trigger ticket issuance
    const order = await createFailedOrder();

    const ticketsBefore = await getOrderTickets(order.id);
    await attemptTicketIssuance(order.id);
    const ticketsAfter = await getOrderTickets(order.id);

    expect(ticketsBefore.length).toBe(ticketsAfter.length);
  });
});
```

### Integration Tests

```typescript
describe('QR Expiration End-to-End', () => {
  it('should handle complete expiration flow', async () => {
    // Create order
    const orderResponse = await request(app)
      .post('/api/v1/bus-orders')
      .send(validOrderData)
      .expect(201);

    const orderId = orderResponse.body.id;

    // Wait for expiration (or manually set expired time)
    await setOrderQrExpired(orderId);

    // Check status
    const statusResponse = await request(app)
      .get(`/api/v1/bus-orders/${orderId}/qr-status`)
      .expect(200);

    expect(statusResponse.body.isExpired).toBe(true);
    expect(statusResponse.body.orderStatus).toBe('failed');

    // Verify payment attempt fails
    const paymentResponse = await attemptPayment(orderResponse.body.customer_id);
    expect(paymentResponse.code).toBe('97');
  });
});
```

## Monitoring and Alerting

### Key Metrics

1. **QR expiration rate**: Percentage of orders that expire before payment
2. **Time to payment**: Average time from QR generation to successful payment
3. **Failed orders due to expiration**: Count of orders marked as failed due to QR expiration

### Logging Examples

```typescript
// Log QR expiration events
this.logger.warn('Order failed due to QR expiration', {
  orderId: order.id,
  orderNumber: order.order_number,
  customerName: order.customer_name,
  generatedAt: order.created_at,
  expiredAt: order.qr_code_expires_at,
  timeElapsed: Date.now() - order.created_at.getTime(),
});

// Log payment attempts on expired QR codes
this.logger.error('Payment attempted on expired QR code', {
  orderId: order.id,
  customerId: body.customer_id,
  expiredAt: order.qr_code_expires_at,
  attemptedAt: new Date(),
  timeSinceExpiration: Date.now() - order.qr_code_expires_at.getTime(),
});
```

## Business Impact

### Customer Experience
- **Clear expectations**: Customers know they have 2 minutes to complete payment
- **No confusion**: Failed orders are clearly marked and explained
- **Simple resolution**: Customer creates a new order if needed

### System Benefits
- **Reduced payment conflicts**: No stale QR codes in the system
- **Clear order states**: Orders are either successful or failed, no ambiguity
- **Better tracking**: Clear metrics on payment success/failure

## Troubleshooting

### Common Scenarios

1. **High expiration rates**
   - Check if 1-minute timeout is appropriate for your users
   - Analyze payment flow for bottlenecks
   - Consider user education about time limits

2. **Orders stuck in pending state**
   - Implement the background job to auto-expire orders
   - Check webhook processing for errors

3. **Customer complaints about expired orders**
   - Review logs to understand timing issues
   - Consider UX improvements for time awareness

## Conclusion

This QR code expiration implementation provides a clean, secure payment flow where expired QR codes result in failed orders. This approach:

- **Simplifies the system**: No need for QR regeneration logic
- **Provides clarity**: Orders are either successful or failed
- **Ensures security**: Limits exposure window for QR codes
- **Improves tracking**: Clear metrics on payment success/failure

The implementation is straightforward to maintain and provides clear business logic that's easy for both developers and customers to understand.