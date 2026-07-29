-- Migration: Add reservation fields to orders table
-- Date: 2025-01-23
-- Description: Add reservation_reference and reservation_expires_at fields to support ticket reservations

-- Add reservation_reference column
ALTER TABLE orders
ADD COLUMN reservation_reference VARCHAR(255) NULL;

-- Add reservation_expires_at column
ALTER TABLE orders
ADD COLUMN reservation_expires_at TIMESTAMP NULL;

-- Add index on reservation_reference for faster lookups
CREATE INDEX idx_orders_reservation_reference ON orders(reservation_reference);

-- Add index on reservation_expires_at for cleanup queries
CREATE INDEX idx_orders_reservation_expires_at ON orders(reservation_expires_at);

-- Add comment for documentation
COMMENT ON COLUMN orders.reservation_reference IS 'Unique reference linking order to reserved tickets';
COMMENT ON COLUMN orders.reservation_expires_at IS 'Timestamp when the ticket reservation expires';