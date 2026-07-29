-- Initialize databases for both services
-- This script runs automatically when the PostgreSQL container starts

-- Create database for Fleet Management Service
CREATE DATABASE fleet_management_db;

-- Create database for Sieu Booking API
CREATE DATABASE sieu_booking_db;

-- Grant all privileges to postgres user for both databases
GRANT ALL PRIVILEGES ON DATABASE fleet_management_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE sieu_booking_db TO postgres;