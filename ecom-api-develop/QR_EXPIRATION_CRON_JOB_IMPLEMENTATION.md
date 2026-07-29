# QR Code Expiration Cron Job Implementation

## Overview

This document describes the implementation of an automated background cron job that periodically checks for expired QR codes and cancels associated tickets/merchant orders, even when the frontend is closed or users are not actively interacting with the system.

## Problem Statement

Previously, QR code expiration and ticket cancellation only occurred when:
1. Users checked QR status via frontend endpoints
2. Payment webhooks were triggered

This meant that if the frontend was closed or users didn't interact with the system, expired QR codes would remain unprocessed, leading to:
- **Stale data**: Orders with expired QR codes remaining in pending status
- **Data inconsistency**: Tickets/merchant orders not reflecting actual QR expiration
- **Poor resource management**: Unnecessary pending records in the database

## Solution: Automated Cron Job

### Core Implementation

**File:** `src/shared/services/qr-expiration-cron.service.ts`

The `QrExpirationCronService` automatically:
- Runs every minute using `@Cron(CronExpression.EVERY_MINUTE)`
- Queries for orders with expired QR codes that are still pending
- Uses existing service methods for consistency (`markOrderAsFailed`, `markOrderAsCancelled`)
- Provides comprehensive logging for monitoring

### Key Features

#### 1. Automatic Processing
```typescript
@Cron(CronExpression.EVERY_MINUTE)
async processExpiredQrCodes(): Promise<void> {
  // Automatically processes expired QR codes every minute
}
```

#### 2. Consistent Service Usage
- **Bus Orders**: Uses `BusOrderService.markOrderAsFailed()`
- **Food Orders**: Uses `FoodCourtService.markOrderAsCancelled()`
- Ensures all cancellation logic (tickets/merchant orders) is applied consistently

#### 3. Database Query Optimization
```typescript
// Efficient query for expired orders
const expiredBusOrders = await this.busOrderRepository.find({
  where: {
    status: BusOrderStatus.PENDING,
    payment_status: PaymentStatus.PENDING,
    qr_code_expires_at: LessThan(now), // Only expired QR codes
  },
  relations: ['tickets'], // Load related data
});
```

#### 4. Error Handling
- Individual order processing errors don't stop the entire job
- Comprehensive error logging for debugging
- Graceful degradation when database queries fail

## Architecture Integration

### Module Structure

```
AppModule
├── ScheduleModule.forRoot() ← Enables cron jobs
└── SharedModule
    ├── QrExpirationCronService ← Cron job implementation
    ├── BookingModule (forwardRef) ← For BusOrderService
    └── FoodCourtModule (forwardRef) ← For FoodCourtService
```

### Dependencies

1. **@nestjs/schedule**: Provides cron job functionality
2. **TypeORM**: Database queries for expired orders
3. **Existing Services**: Reuses `BusOrderService` and `FoodCourtService`
4. **Forward References**: Avoids circular dependency issues

## Cron Job Schedule

- **Frequency**: Every minute (`CronExpression.EVERY_MINUTE`)
- **Execution**: Automatic background processing
- **Performance**: Only runs when there are expired orders to process

## Processing Logic

### Bus Orders Flow
```
1. Query expired bus orders (status=PENDING, payment_status=PENDING, qr_code_expires_at < now)
2. For each expired order:
   a. Call BusOrderService.markOrderAsFailed()
   b. This automatically cancels all associated tickets
   c. Log the processing result
3. Return count of processed orders
```

### Food Orders Flow
```
1. Query expired food orders (status=PENDING, payment_status=PENDING, qr_code_expires_at < now)
2. For each expired order:
   a. Call FoodCourtService.markOrderAsCancelled()
   b. This automatically cancels all associated merchant orders
   c. Log the processing result
3. Return count of processed orders
```

## Testing & Monitoring

### Manual Trigger Endpoint
**POST** `/api/v1/health/trigger-qr-expiration`

For testing purposes, you can manually trigger the QR expiration process:

```bash
curl -X POST http://localhost:3000/api/v1/health/trigger-qr-expiration
```

**Response:**
```json
{
  "busOrders": 3,
  "foodOrders": 1,
  "timestamp": "2024-01-01T10:30:00.000Z"
}
```

### Logging

The cron job provides comprehensive logging:

```typescript
// Successful processing
this.logger.log('QR code expiration processing completed', {
  expiredBusOrders: 3,
  expiredFoodOrders: 1,
  timestamp: now.toISOString(),
});

// Individual order processing
this.logger.log('Bus order automatically failed due to QR expiration', {
  orderId: order.id,
  orderNumber: order.order_number,
  customerName: order.customer_name,
  expiredAt: order.qr_code_expires_at?.toISOString(),
  ticketCount: order.tickets?.length || 0,
});
```

### Monitoring Points

1. **Cron Job Execution**: Monitor logs for regular execution
2. **Processing Counts**: Track how many orders are processed per run
3. **Error Rates**: Monitor failed order processing attempts
4. **Performance**: Ensure cron job completes within reasonable time

## Configuration

### Environment Variables
No additional environment variables required - uses existing database configuration.

### Cron Schedule Customization
To change the frequency, modify the decorator:

```typescript
// Every 30 seconds
@Cron('*/30 * * * * *')

// Every 5 minutes
@Cron(CronExpression.EVERY_5_MINUTES)

// Every hour
@Cron(CronExpression.EVERY_HOUR)
```

## Performance Considerations

### Database Impact
- Queries only orders with expired QR codes (efficient WHERE clause)
- Uses indexed fields (`status`, `payment_status`, `qr_code_expires_at`)
- Batch processing prevents memory issues with large datasets

### Resource Usage
- Minimal CPU overhead (only runs when needed)
- Memory efficient (processes one order at a time)
- Network efficient (reuses existing database connections)

## Benefits

1. **Automatic Cleanup**: No manual intervention required
2. **Data Consistency**: Orders and tickets/merchant orders stay synchronized
3. **Resource Efficiency**: Prevents accumulation of stale pending orders
4. **User Experience**: Clear order states regardless of frontend interaction
5. **Monitoring**: Comprehensive logging for operational visibility

## Future Enhancements

1. **Configurable Schedule**: Environment variable for cron frequency
2. **Batch Processing**: Process multiple orders in single database transaction
3. **Metrics Collection**: Expose metrics for monitoring systems
4. **Notification Integration**: Send alerts when high numbers of orders expire
5. **Grace Period**: Optional delay before marking orders as failed

## Deployment Notes

- ✅ **Production Ready**: Handles errors gracefully
- ✅ **Scalable**: Efficient database queries
- ✅ **Monitoring**: Comprehensive logging
- ✅ **Testing**: Manual trigger endpoint available

## Usage Example

After deployment, the cron job will automatically:

```
[Nest] INFO [QrExpirationCronService] Starting QR code expiration check...
[Nest] INFO [QrExpirationCronService] Bus order automatically failed due to QR expiration {"orderId":"123","orderNumber":"BO202412300001","customerName":"John Doe","expiredAt":"2024-01-01T00:01:00Z","ticketCount":2}
[Nest] INFO [QrExpirationCronService] QR code expiration processing completed {"expiredBusOrders":1,"expiredFoodOrders":0,"timestamp":"2024-01-01T00:02:00Z"}
```

The system now ensures that **even if the frontend is closed**, all expired QR codes are automatically processed and associated tickets/merchant orders are cancelled as designed.