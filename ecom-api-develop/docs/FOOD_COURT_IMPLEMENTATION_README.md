# Food Court Ordering System Implementation

This document describes the implementation of the Food Court Ordering System.

## Overview

The Food Court Ordering System is a complete solution for managing food court operations, including:
- QR code-based table ordering
- Merchant-first selection flow
- Multi-merchant food management
- Dynamic menu display per merchant
- Merchant image management with multiple sizes (logos, cover images, etc.)
- Order processing and tracking
- Status history management

## User Flow

The system now follows a merchant-first approach:

1. **Customer scans QR code** → Gets list of available merchants with images
2. **Customer selects a merchant** → Views menu for that specific merchant
3. **Customer places order** → Order is processed for selected merchant

## Architecture

### Database Schema

The system implements 8 main entities:

1. **FoodCourtTable** - Physical tables with QR codes
2. **FoodCategory** - Dynamic food categories
3. **Merchant** - Food vendors/stalls with image management support
4. **FoodItem** - Individual food items
5. **FoodOrder** - Main order entity
6. **MerchantOrder** - Sub-orders for each merchant
7. **OrderItem** - Individual items within orders
8. **OrderStatusHistory** - Status change audit trail

### Image Management System

The system includes a sophisticated image management system for merchants (following bus API pattern):
- **Multiple Images**: Each merchant can have multiple images (logos, covers, promotional images, etc.)
- **Multiple Image Sizes**: Automatically generates thumbnail, small, medium, large, and original sizes
- **WebP Support**: Optional WebP format generation for better performance
- **Cloud Storage**: Images stored in DigitalOcean Spaces (S3-compatible)
- **CDN Delivery**: Fast image delivery through CDN
- **Image Reordering**: Ability to reorder images for display priority

## API Endpoints

### New Merchant-First Flow Endpoints

- `GET /food-court/merchants` - Get all active merchants (now includes images array)
- `GET /food-court/merchants/qr/:qrCode` - Get merchants by QR code (with table info)
- `GET /food-court/merchants/:merchantId/menu` - Get menu for specific merchant

### Image Management Endpoints (Bus API Pattern)

- `POST /food-court/merchants/:merchantId/images` - Upload image for merchant
- `GET /food-court/merchants/:merchantId/images` - Get all images for merchant
- `DELETE /food-court/merchants/:merchantId/images/:imageId` - Delete specific image
- `DELETE /food-court/merchants/:merchantId/images` - Delete all images from merchant
- `PATCH /food-court/merchants/:merchantId/images/reorder` - Reorder images for merchant

### Legacy Endpoints (Still Available)

- `GET /food-court/menu` - Get full menu (all merchants)
- `GET /food-court/menu/qr/:qrCode` - Get full menu by QR code

### Other Endpoints

- `GET /food-court/tables/:tableId` - Get table information
- `POST /food-court/orders` - Create new order (requires auth)
- `GET /food-court/admin/test` - Health check

## Installation & Setup

1. The entities are automatically created with TypeORM
2. Run seeding: `npm run seed`
3. Configure image upload environment variables:
   - `DO_SPACES_BUCKET_NAME` - DigitalOcean Spaces bucket name
   - `DO_SPACES_ENDPOINT` - DigitalOcean Spaces endpoint
   - `DO_SPACES_ACCESS_KEY_ID` - Access key ID
   - `DO_SPACES_SECRET_ACCESS_KEY` - Secret access key
   - `DO_SPACES_CDN_URL` - CDN URL for image delivery
4. API available at `/food-court/*` endpoints

## Sample Data

The system includes seed data for:
- 5 tables with QR codes
- 4 food categories
- 3 merchants (Pho Saigon, Banh Mi Express, Fresh Juice Bar)
- 6 food items with realistic pricing

## Usage

### New Flow (Recommended)
1. Customer scans QR code → GET `/food-court/merchants/qr/:qrCode`
2. Customer selects merchant → GET `/food-court/merchants/:merchantId/menu`
3. Customer places order → POST `/food-court/orders`

### Image Management (Bus API Pattern)
1. Upload image → POST `/food-court/merchants/:merchantId/images`
   - Supports JPEG, PNG, WebP formats
   - Automatically generates multiple sizes
   - Optional WebP conversion for better performance
2. View all images → GET `/food-court/merchants/:merchantId/images`
3. Delete specific image → DELETE `/food-court/merchants/:merchantId/images/:imageId`
4. Delete all images → DELETE `/food-court/merchants/:merchantId/images`
5. Reorder images → PATCH `/food-court/merchants/:merchantId/images/reorder`

### Legacy Flow
Customers can still access the full menu directly via the existing endpoints.

The system supports both table delivery and self-pickup options.