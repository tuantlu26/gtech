# Bus Ticket Reservation System Implementation Plan

**Version**: 1.0
**Date**: December 2024
**Status**: Planning Phase

## 🎯 Executive Summary

This document outlines the implementation plan for a bus ticket reservation system to address current overbooking issues. The solution involves issuing tickets with "RESERVED" status immediately during order creation, then updating to "ACTIVE" status after payment confirmation.

## 🔗 Integration with Existing System

### Current QR & Payment Infrastructure
The `sieu-booking-api` already has robust QR expiration and payment handling:
- ✅ **QR Expiration**: 2 minutes (120 seconds) with automatic cleanup via cron job
- ✅ **Payment Processing**: BIDV webhook + test endpoint with QR validation
- ✅ **Order Status Management**: Automatic failure handling for expired QR codes

### Integration Approach
This reservation system will **extend** the existing infrastructure:
- **Reservation Duration**: Matches QR expiration (2 minutes)
- **Payment Sources**: Both BIDV webhook and test endpoint will activate reserved tickets
- **Cleanup**: Reuse existing cron job patterns for consistency
- **Error Handling**: Leverage existing QR expiration logic

## 📋 Current Problem Analysis

### Issue Description
Currently, the system doesn't properly validate ticket availability before payment processing, leading to potential overbooking scenarios where:
1. Multiple customers can simultaneously select the same seats
2. Tickets are only issued after payment confirmation
3. No mechanism to hold/reserve seats during the payment process

### Current Flow
```mermaid
sequenceDiagram
    participant User as Customer
    participant SBA as sieu-booking-api
    participant FS as fleet-service

    User->>SBA: Create Order Request
    SBA->>SBA: Create Local Order (PENDING)
    SBA->>SBA: Generate QR Code
    SBA-->>User: Return Order with QR

    Note over User: Customer makes payment

    User->>SBA: Payment Confirmation
    SBA->>FS: Issue Tickets Request
    FS->>FS: Create Tickets (ACTIVE)
    FS-->>SBA: Return Ticket Data
    SBA->>SBA: Update Order (CONFIRMED)
```

### Problems with Current Flow
- **Race Conditions**: Multiple users can book same seats simultaneously
- **No Seat Reservation**: Seats aren't held during payment process
- **Overbooking Risk**: No real-time availability checking
- **Poor UX**: Customer might pay but find no seats available

## 🎯 Proposed Solution

### New Ticket Status: RESERVED

Add a new ticket status `RESERVED` to handle tickets that are temporarily held pending payment.

```typescript
export enum TicketStatus {
  RESERVED = 'reserved',  // NEW: Temporarily held for payment
  ACTIVE = 'active',      // Paid and valid for boarding
  CANCELLED = 'cancelled', // Cancelled by user or system
  USED = 'used',          // Used for boarding
}
```

### New Flow Architecture

```mermaid
sequenceDiagram
    participant User as Customer
    participant SBA as sieu-booking-api
    participant FS as fleet-service

    User->>SBA: Create Order Request
    SBA->>FS: Check Availability
    FS-->>SBA: Availability Confirmed
    SBA->>FS: Issue Reserved Tickets
    FS->>FS: Create Tickets (RESERVED)
    FS-->>SBA: Return Reserved Tickets
    SBA->>SBA: Create Local Order with External IDs
    SBA->>SBA: Generate QR Code
    SBA-->>User: Return Order with QR

    Note over User: Customer makes payment

    User->>SBA: Payment Confirmation
    SBA->>FS: Activate Reserved Tickets
    FS->>FS: Update Tickets (RESERVED → ACTIVE)
    FS-->>SBA: Confirmation
    SBA->>SBA: Update Order (CONFIRMED)
```

## 🏗️ Technical Implementation Plan

### Phase 1: Fleet Service Updates (2-3 days)

#### 1.1 Database Schema Changes

**File**: `fleet-service/src/ticket/entities/fleet-ticket.entity.ts`

```typescript
export enum TicketStatus {
  RESERVED = 'reserved',  // NEW
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  USED = 'used',
}

// Add reservation expiration
@Entity('fleet_tickets')
export class FleetTicket {
  // ... existing fields ...

  @Column({ type: 'timestamp', nullable: true })
  reserved_until?: Date; // NEW: Reservation expiration time

  @Column({ nullable: true })
  reservation_reference?: string; // NEW: Link to booking system order
}
```

#### 1.2 Database Schema Updates

**Database changes needed (no migration files required):**

```sql
-- Add new status to enum
ALTER TYPE ticket_status ADD VALUE 'reserved';

-- Add new columns
ALTER TABLE fleet_tickets
ADD COLUMN reserved_until TIMESTAMP,
ADD COLUMN reservation_reference VARCHAR(255);

-- Add index for cleanup queries
CREATE INDEX idx_fleet_tickets_reserved_until
ON fleet_tickets(reserved_until)
WHERE status = 'reserved';
```

#### 1.3 Updated Seat Availability Logic

**File**: `fleet-service/src/bus-schedule/bus-schedule.service.ts`

```typescript
async calculateRemainingTickets(
  busScheduleId: string,
  departureDate: string,
): Promise<number> {
  const scheduleWithBus = await this.busScheduleRepository.findOne({
    where: { id: busScheduleId },
    relations: ['bus'],
  });

  if (!scheduleWithBus) return 0;

  // Count ACTIVE and RESERVED tickets (both occupy seats)
  const occupiedSeats = await this.fleetTicketRepository.count({
    where: {
      bus_schedule_id: busScheduleId,
      departure_date: new Date(departureDate),
      status: In([TicketStatus.ACTIVE, TicketStatus.RESERVED]),
    },
  });

  return Math.max(0, scheduleWithBus.bus.seats - occupiedSeats);
}
```

#### 1.4 New Ticket Service Methods

**File**: `fleet-service/src/ticket/ticket.service.ts`

```typescript
/**
 * Create reserved tickets for a booking order
 */
async createReservedTickets(
  createReservedTicketsDto: CreateReservedTicketsDto,
): Promise<CreateReservedTicketsResponse> {
  // Validate availability
  await this.validateAvailability(createReservedTicketsDto.tickets);

  // Create tickets with RESERVED status
  const tickets = await this.createTicketsWithStatus(
    createReservedTicketsDto,
    TicketStatus.RESERVED,
  );

  return {
    success: true,
    tickets,
    reservation_expires_at: this.calculateReservationExpiration(),
  };
}

/**
 * Activate reserved tickets after payment confirmation
 */
async activateReservedTickets(
  reservationReference: string,
): Promise<ActivateTicketsResponse> {
  const tickets = await this.fleetTicketRepository.find({
    where: {
      reservation_reference: reservationReference,
      status: TicketStatus.RESERVED,
    },
  });

  if (tickets.length === 0) {
    throw new NotFoundException('No reserved tickets found');
  }

  // Check if reservation is still valid
  const now = new Date();
  const expiredTickets = tickets.filter(t => t.reserved_until < now);

  if (expiredTickets.length > 0) {
    throw new BadRequestException('Reservation has expired');
  }

  // Update status to ACTIVE
  await this.fleetTicketRepository.update(
    { reservation_reference: reservationReference },
    {
      status: TicketStatus.ACTIVE,
      reserved_until: null,
    }
  );

  return { success: true, activated_tickets: tickets.length };
}
```

#### 1.5 Reservation Cleanup Service

**File**: `fleet-service/src/ticket/reservation-cleanup.service.ts`

```typescript
@Injectable()
export class ReservationCleanupService {
  private readonly logger = new Logger(ReservationCleanupService.name);

  constructor(
    @InjectRepository(FleetTicket)
    private fleetTicketRepository: Repository<FleetTicket>,
  ) {}

  /**
   * Clean up expired reservations every minute
   */
  @Cron('0 * * * * *') // Every minute
  async cleanupExpiredReservations(): Promise<void> {
    const now = new Date();

    const expiredTickets = await this.fleetTicketRepository.find({
      where: {
        status: TicketStatus.RESERVED,
        reserved_until: LessThan(now),
      },
    });

    if (expiredTickets.length > 0) {
      await this.fleetTicketRepository.update(
        {
          status: TicketStatus.RESERVED,
          reserved_until: LessThan(now),
        },
        { status: TicketStatus.CANCELLED }
      );

      this.logger.log(`Cleaned up ${expiredTickets.length} expired reservations`);
    }
  }
}
```

### Phase 2: API Endpoints (1-2 days)

#### 2.1 New Controller Methods

**File**: `fleet-service/src/ticket/ticket.controller.ts`

```typescript
/**
 * Create reserved tickets for booking system
 */
@Post('reserve')
@ApiOperation({ summary: 'Create reserved tickets for a booking order' })
async createReservedTickets(
  @Body() createReservedTicketsDto: CreateReservedTicketsDto,
): Promise<CreateReservedTicketsResponse> {
  return this.ticketService.createReservedTickets(createReservedTicketsDto);
}

/**
 * Activate reserved tickets after payment
 */
@Patch('activate/:reservationReference')
@ApiOperation({ summary: 'Activate reserved tickets after payment confirmation' })
async activateReservedTickets(
  @Param('reservationReference') reservationReference: string,
): Promise<ActivateTicketsResponse> {
  return this.ticketService.activateReservedTickets(reservationReference);
}

/**
 * Cancel reserved tickets (e.g., payment failed/expired)
 */
@Patch('cancel-reservation/:reservationReference')
@ApiOperation({ summary: 'Cancel reserved tickets' })
async cancelReservation(
  @Param('reservationReference') reservationReference: string,
): Promise<{ success: boolean }> {
  return this.ticketService.cancelReservation(reservationReference);
}
```

#### 2.2 DTOs for New Endpoints

**File**: `fleet-service/src/ticket/dto/create-reserved-tickets.dto.ts`

```typescript
export class CreateReservedTicketsDto {
  @ApiProperty({ description: 'Unique reference for this reservation' })
  @IsString()
  @IsNotEmpty()
  reservation_reference: string;

  @ApiProperty({ description: 'Customer information' })
  @ValidateNested()
  @Type(() => CustomerInfoDto)
  customer: CustomerInfoDto;

  @ApiProperty({ description: 'List of tickets to reserve' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TicketReservationDto)
  tickets: TicketReservationDto[];

  @ApiProperty({ description: 'Reservation duration in minutes', default: 2 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  reservation_duration_minutes?: number = 2;
}

export class TicketReservationDto {
  @ApiProperty()
  @IsUUID()
  bus_schedule_id: string;

  @ApiProperty()
  @IsUUID()
  dropoff_id: string;

  @ApiProperty()
  @IsDateString()
  departure_date: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  quantity: number;
}
```

### Phase 3: Booking API Updates (2-3 days)

#### 3.1 Updated Order Creation Service

**File**: `sieu-booking-api/src/booking/services/bus-order.service.ts`

```typescript
/**
 * Create bus order with immediate ticket reservation
 */
async createBusOrder(
  createOrderDto: CreateBusOrderDto,
): Promise<BusOrderResponseDto> {
  this.logger.log('Creating bus order with ticket reservation', {
    customerName: createOrderDto.customer_name,
    ticketCount: createOrderDto.tickets.length,
  });

  try {
    // Step 1: Check availability in fleet service
    const availabilityCheck = await this.checkTicketAvailability(
      createOrderDto.tickets
    );

    if (!availabilityCheck.available) {
      throw new BadRequestException(
        `Insufficient tickets available: ${availabilityCheck.message}`
      );
    }

    // Step 2: Reserve tickets in fleet service (aligned with QR expiration)
    const reservationReference = this.generateReservationReference();
    const reservedTickets = await this.reserveTicketsInFleetService(
      createOrderDto,
      reservationReference
    );

    // Step 3: Create local order with reservation data
    const localOrder = await this.createOrderLocallyWithReservation(
      createOrderDto,
      reservedTickets,
      reservationReference
    );

    // Step 4: Generate QR code for payment (2 minutes expiration)
    const qrData = await this.generateQrCode(localOrder);

    // Step 5: Update order with payment data (same expiration as QR)
    const finalOrder = await this.updateOrderWithPaymentData(
      localOrder.id,
      qrData,
      reservedTickets.reservation_expires_at
    );

    return this.mapToResponseDto(finalOrder);

  } catch (error) {
    this.logger.error('Failed to create bus order with reservation', {
      error: error.message,
      customerName: createOrderDto.customer_name,
    });
    throw error;
  }
}

/**
 * Check ticket availability before reservation
 */
private async checkTicketAvailability(
  tickets: CreateTicketDto[],
): Promise<{ available: boolean; message?: string }> {
  for (const ticket of tickets) {
    const remaining = await this.fleetServiceClient.checkAvailability(
      ticket.bus_schedule_id,
      ticket.departure_date
    );

    if (remaining < ticket.quantity) {
      return {
        available: false,
        message: `Only ${remaining} tickets available for requested journey`,
      };
    }
  }

  return { available: true };
}

/**
 * Reserve tickets in fleet service (2 minutes to match QR expiration)
 */
private async reserveTicketsInFleetService(
  createOrderDto: CreateBusOrderDto,
  reservationReference: string,
): Promise<CreateReservedTicketsResponse> {
  const reservationRequest: CreateReservedTicketsDto = {
    reservation_reference: reservationReference,
    customer: {
      name: createOrderDto.customer_name,
      phone: createOrderDto.customer_phone,
      email: createOrderDto.customer_email,
    },
    tickets: createOrderDto.tickets.map(ticket => ({
      bus_schedule_id: ticket.bus_schedule_id,
      dropoff_id: ticket.dropoff_id,
      departure_date: ticket.departure_date,
      quantity: ticket.quantity,
    })),
    reservation_duration_minutes: 2, // 2 minutes to match QR expiration
  };

  return await this.fleetServiceClient.reserveTickets(reservationRequest);
}
```

#### 3.2 BIDV Webhook Updates (Primary Payment Source)

**File**: `sieu-booking-api/src/bidv-webhook-logs/bidv-webhook-logs.service.ts`

The BIDV webhook currently handles QR expiration checking. We need to extend it to activate reserved tickets:

```typescript
private async handleOrderBus(order: BusOrder, body: BidvWebhookPayBillDto) {
  try {
    if (Math.floor(order.total_amount) !== parseInt(body.amount))
      return BIDV_WEBHOOK_RESPONSE.NOT_ENOUGH_PRICE;

    // Check if QR code has expired (existing logic)
    if (isQrCodeExpired(order.qr_code_expires_at)) {
      // Mark order as failed and cancel reservation
      await this.busOrdersRepo.update(order.id, {
        status: BusOrderStatus.FAILED,
        notes: `${order.notes || ''} - Payment failed: QR code expired`,
      });

      // Cancel reserved tickets in fleet service
      if (order.reservation_reference) {
        await this.fleetServiceClient.cancelReservation(order.reservation_reference);
      }

      return BIDV_WEBHOOK_RESPONSE.QR_CODE_EXPIRED;
    }

    // Update payment status
    await this.busOrdersRepo.update(order.id, {
      payment_status: PaymentStatus.PAID,
    });

    // Activate reserved tickets instead of creating new tickets
    if (order.reservation_reference) {
      await this.activateReservedTickets(order.reservation_reference);

      // Update order status to confirmed
      await this.busOrdersRepo.update(order.id, {
        status: BusOrderStatus.CONFIRMED,
      });
    } else {
      // Fallback to old flow for orders without reservation
      await this.sendBusOrderToExternalSystem(order);
    }

    return BIDV_WEBHOOK_RESPONSE.SUCCESS;
  } catch (error) {
    throw error;
  }
}

/**
 * Activate reserved tickets in fleet service
 */
private async activateReservedTickets(reservationReference: string): Promise<void> {
  try {
    const response = await this.fleetServiceClient.activateReservedTickets(
      reservationReference
    );

    this.logger.log('Successfully activated reserved tickets via webhook', {
      reservationReference,
      activatedCount: response.activated_tickets,
    });

  } catch (error) {
    this.logger.error('Failed to activate reserved tickets via webhook', {
      reservationReference,
      error: error.message,
    });
    throw error;
  }
}
```

#### 3.3 Test Endpoint Updates (Secondary Payment Source)

**File**: `sieu-booking-api/src/booking/services/bus-order.service.ts`

Update the existing test endpoint to handle reservation activation:

```typescript
/**
 * Update payment status and activate reserved tickets (Test endpoint)
 */
async updatePaymentStatus(
  id: string,
  updateStatusDto: UpdateOrderStatusDto,
): Promise<BusOrderResponseDto> {
  const order = await this.busOrderRepository.findOne({
    where: { id },
    relations: ['tickets', 'departure_place', 'arrival_place'],
  });

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  // Check QR expiration first
  if (isQrCodeExpired(order.qr_code_expires_at)) {
    throw new BadRequestException('QR code has expired. Cannot process payment.');
  }

  const paymentStatus = updateStatusDto.payment_status || PaymentStatus.PAID;

  // Update payment status locally
  const updatedOrder = await this.busOrderRepository.save({
    ...order,
    payment_status: paymentStatus,
    notes: updateStatusDto.notes
      ? `${order.notes || ''} - ${updateStatusDto.notes}`
      : order.notes,
  });

  // If payment is confirmed, activate reserved tickets
  if (paymentStatus === PaymentStatus.PAID) {
    try {
      if (order.reservation_reference) {
        // New flow: Activate reserved tickets
        await this.activateReservedTickets(order.reservation_reference);

        // Update order status to confirmed
        await this.busOrderRepository.update(id, {
          status: BusOrderStatus.CONFIRMED,
        });
      } else {
        // Fallback: Old ticket issuance flow
        await this.issueTicketsForOrder(updatedOrder);
      }
    } catch (error) {
      this.logger.error('Failed to process ticket activation/issuance', {
        orderId: id,
        reservationReference: order.reservation_reference,
        error: error.message,
      });

      // Update order status to failed
      await this.busOrderRepository.update(id, {
        status: BusOrderStatus.FAILED,
        notes: `${updatedOrder.notes || ''} - Failed to process tickets: ${error.message}`,
      });

      throw new BadRequestException(
        `Payment updated but failed to process tickets: ${error.message}`
      );
    }
  }

  // Return the updated order
  const finalOrder = await this.busOrderRepository.findOne({
    where: { id },
    relations: ['tickets', 'departure_place', 'arrival_place'],
  });

  return this.mapToResponseDto(finalOrder);
}
```

### Phase 4: Database Schema Updates (1 day)

#### 4.1 Booking API Schema Changes

**File**: `sieu-booking-api/src/booking/entities/bus-order.entity.ts`

```typescript
@Entity('bus_orders')
export class BusOrder {
  // ... existing fields ...

  @Column({ type: 'varchar', length: 100, nullable: true })
  @ApiProperty({
    description: 'Reservation reference for fleet service tickets',
  })
  reservation_reference?: string;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({
    description: 'When the ticket reservation expires',
  })
  reservation_expires_at?: Date;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    nullable: true,
  })
  @ApiProperty({
    description: 'Status of ticket reservation',
  })
  reservation_status?: ReservationStatus;
}

export enum ReservationStatus {
  RESERVED = 'reserved',
  ACTIVATED = 'activated',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}
```

#### 4.2 Database Schema Updates Required

**Fleet Service (no migration files needed):**
```sql
-- Add new status to enum
ALTER TYPE ticket_status ADD VALUE 'reserved';

-- Add new columns
ALTER TABLE fleet_tickets
ADD COLUMN reserved_until TIMESTAMP,
ADD COLUMN reservation_reference VARCHAR(255);

-- Add indexes
CREATE INDEX idx_fleet_tickets_reserved_until
ON fleet_tickets(reserved_until)
WHERE status = 'reserved';

CREATE INDEX idx_fleet_tickets_reservation_ref
ON fleet_tickets(reservation_reference)
WHERE reservation_reference IS NOT NULL;
```

**Booking API (no migration files needed):**
```sql
-- Create new enum type
CREATE TYPE reservation_status AS ENUM ('reserved', 'activated', 'expired', 'cancelled');

-- Add new columns
ALTER TABLE bus_orders
ADD COLUMN reservation_reference VARCHAR(100),
ADD COLUMN reservation_expires_at TIMESTAMP,
ADD COLUMN reservation_status reservation_status;

-- Add index
CREATE INDEX idx_bus_orders_reservation_ref
ON bus_orders(reservation_reference)
WHERE reservation_reference IS NOT NULL;
```

### Phase 5: Error Handling & Recovery (1-2 days)

#### 5.1 Reservation Expiration Handling

**File**: `sieu-booking-api/src/booking/services/reservation-monitor.service.ts`

```typescript
@Injectable()
export class ReservationMonitorService {
  private readonly logger = new Logger(ReservationMonitorService.name);

  constructor(
    @InjectRepository(BusOrder)
    private busOrderRepository: Repository<BusOrder>,
    private fleetServiceClient: FleetServiceClient,
  ) {}

  /**
   * Monitor and handle expired reservations
   */
  @Cron('0 */2 * * * *') // Every 2 minutes
  async handleExpiredReservations(): Promise<void> {
    const now = new Date();

    const expiredOrders = await this.busOrderRepository.find({
      where: {
        reservation_status: ReservationStatus.RESERVED,
        reservation_expires_at: LessThan(now),
        payment_status: PaymentStatus.PENDING,
      },
    });

    for (const order of expiredOrders) {
      try {
        // Cancel reservation in fleet service
        await this.fleetServiceClient.cancelReservation(
          order.reservation_reference
        );

        // Update local order status
        await this.busOrderRepository.update(order.id, {
          status: BusOrderStatus.CANCELLED,
          reservation_status: ReservationStatus.EXPIRED,
          notes: `${order.notes || ''} - Reservation expired at ${now.toISOString()}`,
        });

        this.logger.log('Handled expired reservation', {
          orderId: order.id,
          reservationReference: order.reservation_reference,
        });

      } catch (error) {
        this.logger.error('Failed to handle expired reservation', {
          orderId: order.id,
          error: error.message,
        });
      }
    }
  }
}
```

#### 5.2 Failure Recovery Scenarios

1. **Fleet Service Unavailable During Reservation**:
   - Return error to user immediately
   - Don't create local order
   - User retries the entire process

2. **Fleet Service Unavailable During Activation**:
   - Mark order as failed locally
   - Implement retry mechanism with exponential backoff
   - Manual intervention capability for support team

3. **Payment Webhook Delayed**:
   - Reservation auto-expires, tickets get cancelled
   - When webhook arrives, check ticket status
   - If cancelled, process refund automatically

### Phase 6: Configuration & Monitoring (1 day)

#### 6.1 Configuration Settings

**File**: `fleet-service/src/config/reservation.config.ts`

```typescript
export interface ReservationConfig {
  defaultDurationMinutes: number;
  maxDurationMinutes: number;
  cleanupIntervalMinutes: number;
  retryAttempts: number;
  retryDelayMs: number;
}

export const defaultReservationConfig: ReservationConfig = {
  defaultDurationMinutes: 2,  // Align with QR expiration in sieu-booking-api
  maxDurationMinutes: 5,      // Maximum allowed reservation time
  cleanupIntervalMinutes: 1,  // Clean up every minute (same as QR expiration cron)
  retryAttempts: 3,
  retryDelayMs: 5000,
};
```

#### 6.2 Monitoring & Metrics

```typescript
// Metrics to track
interface ReservationMetrics {
  reservationsCreated: number;
  reservationsActivated: number;
  reservationsExpired: number;
  reservationsCancelled: number;
  averageReservationDuration: number;
  activationFailures: number;
}
```

## 🧪 Testing Strategy

### Unit Tests
- [ ] Ticket status transitions
- [ ] Availability calculation with reserved tickets
- [ ] Reservation expiration logic
- [ ] Error handling scenarios

### Integration Tests
- [ ] End-to-end order creation with reservation
- [ ] Payment confirmation and activation flow
- [ ] Reservation expiration and cleanup
- [ ] Fleet service communication

### Load Testing
- [ ] Concurrent reservation requests
- [ ] High-volume seat availability checks
- [ ] Database performance under load

## 📈 Performance Considerations

### Database Optimizations
- Index on `(status, reserved_until)` for cleanup queries
- Index on `reservation_reference` for activation lookups
- Partitioning for large ticket tables

### Caching Strategy
- Cache seat availability for popular routes (5-second TTL)
- Cache bus schedule data (longer TTL)
- Invalidate cache on ticket status changes

### Monitoring
- Reservation creation/activation rates
- Expiration rates (should be low)
- Average reservation duration
- Database query performance

## 🚀 Deployment Plan

### Phase 1: Fleet Service Deployment
1. Apply database schema changes directly
2. Deploy new fleet service version
3. Verify reservation endpoints work
4. Monitor ticket status transitions

### Phase 2: Booking API Deployment
1. Apply database schema changes directly
2. Deploy new booking API version
3. Verify end-to-end flow
4. Monitor order creation success rates

### Phase 3: Monitoring Setup
1. Deploy monitoring dashboards
2. Set up alerts for high expiration rates
3. Configure logging for debugging

## 🔧 Rollback Strategy

### If Issues Occur
1. **Service Rollback**: Revert to previous deployment (old code ignores new columns)
2. **Database Rollback**: Schema changes are additive, old code continues to work
3. **Data Cleanup**: Script to convert RESERVED tickets back to previous flow if needed

### Monitoring Indicators
- High reservation expiration rates (>10%)
- Payment confirmation failures
- Database performance degradation
- Customer complaints about seat availability

## 📋 Success Metrics

### Technical Metrics
- [ ] Zero overbooking incidents
- [ ] <5% reservation expiration rate
- [ ] <2s response time for availability checks
- [ ] >99.9% uptime for reservation service

### Business Metrics
- [ ] Improved customer satisfaction
- [ ] Reduced customer service complaints
- [ ] Increased booking conversion rates
- [ ] Better seat utilization analytics

---

## 📞 Contact & Support

**Project Owner**: Development Team
**Technical Lead**: [Name]
**Database Admin**: [Name]
**DevOps**: [Name]

**Review Date**: 2 weeks after deployment
**Next Iteration**: Enhanced reservation features (seat selection, longer holds)

## ⏱️ Implementation Timeline

**Total Estimated Time**: 6-9 days

### Integration Benefits
Since this extends existing QR expiration infrastructure:
- **Reduced Risk**: Leverages proven QR/payment systems
- **Faster Development**: Reuses existing cron jobs and validation logic
- **Consistent UX**: Same 2-minute timeout as current QR codes
- **Easier Testing**: Can test alongside existing payment flows

### Phase Breakdown
1. **Fleet Service (3-4 days)**: Database schema, new ticket status, reservation logic, cleanup
2. **Booking API (2-3 days)**: Database schema, extend webhook and test endpoint for activation
3. **Testing (2-3 days)**: Integration with existing QR and payment flows
4. **Deployment (1 day)**: Deploy both services and monitor