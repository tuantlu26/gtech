# Ticket Status Flow Documentation

## Overview

This document describes the ticket status flow in the Fleet Service system. The system manages bus tickets through various statuses that reflect the lifecycle of a ticket from creation to completion.

## Ticket Status Enum

The system defines three main ticket statuses:

```typescript
export enum TicketStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  USED = 'used',
}
```

## Flow Chart

```mermaid
flowchart TD
    A[Order Created] --> B[Ticket Created with ACTIVE Status]
    B --> C{Status Check}

    C -->|Customer Cancels| D[Update to CANCELLED]
    C -->|Customer Uses Ticket| E[Update to USED]
    C -->|System Check| F{Departure Time}

    F -->|Before Departure| G[Remains ACTIVE]
    F -->|After Departure| H[Auto Update to USED]

    D --> I[End State: CANCELLED]
    E --> J[End State: USED]
    G --> K[Can Still Be Cancelled or Used]
    H --> J

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style D fill:#ffebee
    style E fill:#e8f5e8
    style I fill:#ffcdd2
    style J fill:#c8e6c9
```

## Status Definitions

### 1. ACTIVE Status
- **Description**: The ticket is valid and ready for use
- **When Applied**:
  - When a ticket is first created during order processing
  - Default status for all new tickets
- **Business Rules**:
  - Ticket can be used for boarding
  - Ticket can be cancelled (subject to cancellation policies)
  - Ticket is counted in seat availability calculations
  - Ticket is valid until departure time

### 2. CANCELLED Status
- **Description**: The ticket has been cancelled and is no longer valid
- **When Applied**:
  - Customer requests cancellation
  - Administrative cancellation
  - System cancellation due to schedule changes
- **Business Rules**:
  - Ticket cannot be used for boarding
  - Seat becomes available for other customers
  - May trigger refund processing
  - Final state - cannot be reactivated

### 3. USED Status
- **Description**: The ticket has been used for boarding and the journey is complete
- **When Applied**:
  - Customer boards the bus
  - Automatic update after departure time
  - Manual marking by staff
- **Business Rules**:
  - Ticket cannot be cancelled
  - Seat remains occupied for the journey
  - Final state - represents completed journey

## Status Transitions

### Allowed Transitions

1. **ACTIVE → CANCELLED**
   - **Trigger**: Customer cancellation, administrative action
   - **Conditions**: Before departure time (configurable policy)
   - **Actions**: Release seat, process refund if applicable

2. **ACTIVE → USED**
   - **Trigger**: Customer boarding, automatic system update
   - **Conditions**: Valid ticket, before or during departure
   - **Actions**: Mark as used, maintain seat occupancy

3. **CANCELLED → No Further Transitions**
   - **Reason**: Final state, cannot be reactivated
   - **Business Logic**: Prevents reuse of cancelled tickets

4. **USED → No Further Transitions**
   - **Reason**: Final state, represents completed journey
   - **Business Logic**: Maintains journey integrity

### Automatic Transitions

The system automatically updates ticket status based on business rules:

- **Post-Departure Auto-Update**: Tickets that remain ACTIVE after departure time are automatically marked as USED
- **Schedule Cancellation**: If a bus schedule is cancelled, all ACTIVE tickets are automatically marked as CANCELLED

## Implementation Details

### Database Schema

```sql
-- Ticket status is stored as an enum in the fleet_tickets table
CREATE TYPE ticket_status AS ENUM ('active', 'cancelled', 'used');

ALTER TABLE fleet_tickets
ADD COLUMN status ticket_status DEFAULT 'active';
```

### Code Implementation

```typescript
// Ticket status enum definition
export enum TicketStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  USED = 'used',
}

// Entity definition with status field
@Entity('fleet_tickets')
export class FleetTicket {
  @Column({
    type: 'enum',
    enum: TicketStatus,
    default: TicketStatus.ACTIVE,
  })
  status: TicketStatus;
}
```

### Status Update Methods

```typescript
// Example status update methods
async updateTicketStatus(ticketId: string, newStatus: TicketStatus): Promise<FleetTicket> {
  const ticket = await this.fleetTicketRepository.findOne({ where: { id: ticketId } });

  if (!ticket) {
    throw new NotFoundException('Ticket not found');
  }

  // Validate status transition
  this.validateStatusTransition(ticket.status, newStatus);

  ticket.status = newStatus;
  return await this.fleetTicketRepository.save(ticket);
}

private validateStatusTransition(currentStatus: TicketStatus, newStatus: TicketStatus): void {
  const allowedTransitions = {
    [TicketStatus.ACTIVE]: [TicketStatus.CANCELLED, TicketStatus.USED],
    [TicketStatus.CANCELLED]: [],
    [TicketStatus.USED]: [],
  };

  if (!allowedTransitions[currentStatus].includes(newStatus)) {
    throw new BadRequestException(`Invalid status transition from ${currentStatus} to ${newStatus}`);
  }
}
```

## Business Logic Integration

### Seat Availability Calculation

```typescript
// Only ACTIVE tickets count towards seat occupancy
const soldTicketsCount = await this.fleetTicketRepository.count({
  where: {
    bus_schedule_id: busScheduleId,
    departure_date: new Date(departureDate),
    status: TicketStatus.ACTIVE, // Only count active tickets
  },
});
```

### Search and Filtering

```typescript
// Filter tickets by status
const tickets = await this.fleetTicketRepository.find({
  where: {
    status: TicketStatus.ACTIVE, // Only active tickets
    departure_date: departureDate,
  },
});
```

## API Endpoints

### Update Ticket Status

```typescript
@Patch(':id/status')
async updateTicketStatus(
  @Param('id') id: string,
  @Body() updateDto: { status: TicketStatus }
): Promise<FleetTicket> {
  return this.ticketService.updateTicketStatus(id, updateDto.status);
}
```

### Query Tickets by Status

```typescript
@Get()
async getTickets(@Query() queryDto: GetTicketsQueryDto): Promise<FleetTicket[]> {
  // status filter is included in queryDto
  return this.ticketService.findAll(queryDto);
}
```

## Error Handling

### Invalid Status Transitions

```typescript
// Throws BadRequestException for invalid transitions
if (!this.isValidTransition(currentStatus, newStatus)) {
  throw new BadRequestException(
    `Cannot transition ticket from ${currentStatus} to ${newStatus}`
  );
}
```

### Business Rule Violations

```typescript
// Check cancellation policy
if (newStatus === TicketStatus.CANCELLED) {
  const canCancel = await this.checkCancellationPolicy(ticket);
  if (!canCancel) {
    throw new BadRequestException('Ticket cannot be cancelled at this time');
  }
}
```

## Monitoring and Analytics

### Status Distribution

Track the distribution of ticket statuses for business insights:

```typescript
const statusDistribution = await this.fleetTicketRepository
  .createQueryBuilder('ticket')
  .select('ticket.status')
  .addSelect('COUNT(*)', 'count')
  .groupBy('ticket.status')
  .getRawMany();
```

### Transition Logging

Log all status transitions for audit purposes:

```typescript
async logStatusTransition(
  ticketId: string,
  fromStatus: TicketStatus,
  toStatus: TicketStatus,
  userId?: string
): Promise<void> {
  await this.auditLogRepository.save({
    entity_type: 'FleetTicket',
    entity_id: ticketId,
    action: 'STATUS_CHANGE',
    old_value: fromStatus,
    new_value: toStatus,
    user_id: userId,
    timestamp: new Date(),
  });
}
```

## Testing Considerations

### Unit Tests

```typescript
describe('Ticket Status Transitions', () => {
  it('should allow ACTIVE to CANCELLED transition', async () => {
    const ticket = createMockTicket(TicketStatus.ACTIVE);
    const result = await service.updateTicketStatus(ticket.id, TicketStatus.CANCELLED);
    expect(result.status).toBe(TicketStatus.CANCELLED);
  });

  it('should prevent CANCELLED to ACTIVE transition', async () => {
    const ticket = createMockTicket(TicketStatus.CANCELLED);
    await expect(
      service.updateTicketStatus(ticket.id, TicketStatus.ACTIVE)
    ).rejects.toThrow(BadRequestException);
  });
});
```

### Integration Tests

```typescript
describe('Ticket Status Business Logic', () => {
  it('should automatically mark tickets as USED after departure', async () => {
    // Test automatic status updates
  });

  it('should release seats when tickets are cancelled', async () => {
    // Test seat availability updates
  });
});
```

## Future Enhancements

### Potential Status Additions

1. **EXPIRED**: For tickets that passed departure time without being used
2. **REFUNDED**: For cancelled tickets that have been refunded
3. **PENDING**: For tickets awaiting payment confirmation

### Advanced Features

1. **Partial Cancellation**: Allow cancellation of specific tickets in an order
2. **Status History**: Track all status changes with timestamps
3. **Conditional Transitions**: Add business rules for status changes
4. **Notification System**: Alert customers of status changes

## Conclusion

The ticket status flow provides a robust foundation for managing the complete lifecycle of bus tickets. The three-status system (ACTIVE, CANCELLED, USED) covers all essential business scenarios while maintaining data integrity and supporting operational requirements.

The implementation ensures that:
- Status transitions are validated and controlled
- Business rules are enforced consistently
- Seat availability calculations are accurate
- Audit trails are maintained
- The system is extensible for future enhancements