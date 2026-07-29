-- Fleet Service Database Schema Changes for Ticket Reservation System
-- Apply these changes directly to the fleet-service database

-- 1. Add new RESERVED status to the ticket_status enum
ALTER TYPE ticket_status ADD VALUE 'reserved';

-- 2. Add new columns to fleet_tickets table for reservation tracking
ALTER TABLE fleet_tickets
ADD COLUMN reserved_until TIMESTAMP NULL,
ADD COLUMN reservation_reference VARCHAR(255) NULL;

-- 3. Add indexes for efficient queries

-- Index for cleanup queries (finding expired reservations)
CREATE INDEX idx_fleet_tickets_reserved_until
ON fleet_tickets(reserved_until)
WHERE status = 'reserved';

-- Index for reservation reference lookups
CREATE INDEX idx_fleet_tickets_reservation_ref
ON fleet_tickets(reservation_reference)
WHERE reservation_reference IS NOT NULL;

-- Index for status and reservation queries
CREATE INDEX idx_fleet_tickets_status_reserved
ON fleet_tickets(status, reserved_until)
WHERE status = 'reserved';

-- 4. Verify the changes (optional queries for testing)

-- Check if the enum value was added successfully
-- SELECT enum_range(NULL::ticket_status);

-- Check if columns were added successfully
-- SELECT column_name, data_type, is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'fleet_tickets'
-- AND column_name IN ('reserved_until', 'reservation_reference');

-- Check if indexes were created successfully
-- SELECT indexname, indexdef
-- FROM pg_indexes
-- WHERE tablename = 'fleet_tickets'
-- AND indexname LIKE 'idx_fleet_tickets_%';

-- 5. Sample queries to test the new functionality (for verification)

-- Count reserved tickets
-- SELECT COUNT(*) as reserved_count
-- FROM fleet_tickets
-- WHERE status = 'reserved';

-- Find expired reservations
-- SELECT id, ticket_number, reservation_reference, reserved_until
-- FROM fleet_tickets
-- WHERE status = 'reserved'
-- AND reserved_until < NOW();

-- Count tickets by status
-- SELECT status, COUNT(*) as count
-- FROM fleet_tickets
-- GROUP BY status
-- ORDER BY status;