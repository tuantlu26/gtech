-- Sieu Booking API Database Schema Changes for Ticket Reservation System
-- Apply these changes directly to the sieu-booking-api database

-- 1. Create new enum type for reservation status
CREATE TYPE reservation_status AS ENUM ('reserved', 'activated', 'expired', 'cancelled');

-- 2. Add new columns to bus_orders table for reservation tracking
ALTER TABLE bus_orders
ADD COLUMN reservation_reference VARCHAR(100) NULL,
ADD COLUMN reservation_expires_at TIMESTAMP NULL,
ADD COLUMN reservation_status reservation_status NULL;

-- 3. Add indexes for efficient queries

-- Index for reservation reference lookups
CREATE INDEX idx_bus_orders_reservation_ref
ON bus_orders(reservation_reference)
WHERE reservation_reference IS NOT NULL;

-- Index for finding orders by reservation status
CREATE INDEX idx_bus_orders_reservation_status
ON bus_orders(reservation_status)
WHERE reservation_status IS NOT NULL;

-- Index for expired reservations cleanup
CREATE INDEX idx_bus_orders_reservation_expired
ON bus_orders(reservation_expires_at, reservation_status)
WHERE reservation_status = 'reserved';

-- 4. Verify the changes (optional queries for testing)

-- Check if the enum type was created successfully
-- SELECT enum_range(NULL::reservation_status);

-- Check if columns were added successfully
-- SELECT column_name, data_type, is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'bus_orders'
-- AND column_name IN ('reservation_reference', 'reservation_expires_at', 'reservation_status');

-- Check if indexes were created successfully
-- SELECT indexname, indexdef
-- FROM pg_indexes
-- WHERE tablename = 'bus_orders'
-- AND indexname LIKE 'idx_bus_orders_reservation_%';

-- 5. Sample queries to test the new functionality (for verification)

-- Count orders with reservations
-- SELECT COUNT(*) as reservation_count
-- FROM bus_orders
-- WHERE reservation_reference IS NOT NULL;

-- Find orders with expired reservations
-- SELECT id, order_number, reservation_reference, reservation_expires_at, reservation_status
-- FROM bus_orders
-- WHERE reservation_status = 'reserved'
-- AND reservation_expires_at < NOW();

-- Count orders by reservation status
-- SELECT reservation_status, COUNT(*) as count
-- FROM bus_orders
-- WHERE reservation_status IS NOT NULL
-- GROUP BY reservation_status
-- ORDER BY reservation_status;