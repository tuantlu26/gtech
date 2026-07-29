# Ticket System Overview

## Introduction

The Fleet Service ticket system manages the complete lifecycle of bus tickets from creation to completion. This document provides a high-level overview of the ticket system architecture and functionality.

## System Components

### Core Entities

1. **FleetTicket** - The main ticket entity with status management
2. **Order** - Groups multiple tickets for a customer
3. **BusSchedule** - Defines bus routes and schedules
4. **BusDropOff** - Specifies destination points and pricing

### Key Features

- **Status Management**: Three-state system (ACTIVE, CANCELLED, USED)
- **Seat Availability**: Real-time calculation based on active tickets
- **Issuer Tracking**: Records which employee/fleet issued each ticket
- **Sales Channels**: Supports online and counter sales
- **Customer Information**: Stores passenger details and contact info

## Ticket Lifecycle

### 1. Creation
- Tickets are created when an order is placed
- Default status: ACTIVE
- Unique ticket number generated automatically
- Seat is reserved for the passenger

### 2. Active Period
- Ticket is valid for boarding
- Can be cancelled (subject to policies)
- Counts towards seat availability
- Valid until departure time

### 3. Completion
- **Used**: Customer boards the bus
- **Cancelled**: Customer cancels before departure
- **Auto-used**: System marks as used after departure

## Status Flow

For detailed information about ticket status transitions, see:
- [Ticket Status Flow Documentation](ticket-status-flow.md)
- [Ticket Status Flow Chart](ticket-status-flowchart.md)

## API Endpoints

### Order Management
- `POST /orders` - Create new order with tickets
- `GET /orders` - List all orders
- `GET /orders/:id` - Get specific order
- `PATCH /orders/:id` - Update order

### Ticket Operations
- `GET /tickets` - List tickets with filters
- `PATCH /tickets/:id` - Update ticket details
- `PATCH /tickets/:id/status` - Update ticket status

### Schedule Search
- `GET /bus-schedules/search` - Find available schedules
- `GET /places/with-schedules` - Get places with schedules

## Business Rules

### Seat Availability
- Only ACTIVE tickets count towards occupancy
- Real-time calculation based on bus capacity
- Prevents overbooking

### Status Transitions
- ACTIVE → CANCELLED: Before departure
- ACTIVE → USED: During boarding or after departure
- CANCELLED/USED: Final states, no further changes

### Issuer Tracking
- Records employee who created the ticket
- Records fleet responsible for the ticket
- Supports retailer and official employee workflows

## Data Model

### FleetTicket Entity
```typescript
{
  id: string;
  ticket_number: string;
  bus_schedule_id: string;
  dropoff_id: string;
  departure_date: Date;
  departure_time: string;
  price: number;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  status: TicketStatus;
  sale_channel: SaleChannel;
  external_order_id?: string;
  issued_by_employee_id?: string;
  issued_by_fleet_id?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}
```

### Status Enum
```typescript
enum TicketStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  USED = 'used'
}
```

### Sale Channel Enum
```typescript
enum SaleChannel {
  ONLINE = 'online',
  COUNTER = 'counter'
}
```

## Integration Points

### Authentication & Authorization
- JWT-based authentication for employees
- Role-based access control (Admin, Manager, Operator, Retailer)
- Fleet-specific permissions for retailers

### External Systems
- Payment processing integration
- Notification system for status changes
- Reporting and analytics

## Monitoring & Analytics

### Key Metrics
- Ticket status distribution
- Cancellation rates
- Seat utilization
- Revenue per route

### Audit Trail
- All status changes logged
- Issuer information tracked
- Timestamp for all operations

## Error Handling

### Common Scenarios
- Invalid status transitions
- Overbooking attempts
- Cancellation policy violations
- Missing required data

### Error Responses
- HTTP 400 for business rule violations
- HTTP 404 for not found resources
- HTTP 409 for conflict situations
- Detailed error messages with context

## Testing Strategy

### Unit Tests
- Status transition validation
- Business rule enforcement
- Data validation

### Integration Tests
- End-to-end ticket creation
- Status update workflows
- Seat availability calculations

### E2E Tests
- Complete customer journey
- Employee workflows
- Error scenarios

## Future Enhancements

### Planned Features
- Partial order cancellation
- Advanced refund processing
- Real-time notifications
- Mobile boarding passes

### Potential Improvements
- Additional ticket statuses (EXPIRED, REFUNDED)
- Dynamic pricing
- Loyalty program integration
- Multi-language support

## Documentation Structure

1. **[Ticket Status Flow](ticket-status-flow.md)** - Detailed status management
2. **[Ticket Status Flow Chart](ticket-status-flowchart.md)** - Visual representation
3. **[API Documentation](../README.md)** - Endpoint specifications
4. **[Database Schema](../database/)** - Entity relationships

## Support & Maintenance

### Common Issues
- Status synchronization problems
- Seat availability discrepancies
- Cancellation policy questions

### Troubleshooting
- Check audit logs for status changes
- Verify seat calculations
- Review business rule configurations

---

For technical implementation details, refer to the source code in the `src/ticket/` and `src/order/` directories.