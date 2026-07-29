# Food Court Ordering System - Database Design Plan

## 1. Overview

This system allows users to order food from multiple merchants using QR codes. The system supports multi-merchant ordering, order splitting, and both self-pickup and general delivery options.

**Current Scope**: Multiple Merchants, Dynamic Food Categories

## 2. Core Requirements

- **Multi-merchant support**: Multiple food vendors
- **QR ordering**: QR codes for easy menu access
- **Multi-merchant orders**: Users can order from multiple merchants simultaneously
- **Order splitting**: Orders are automatically separated per merchant
- **Delivery options**: Self-pickup or general delivery
- **Simple food items**: Name, price, and images only (no complex toppings)
- **Dynamic food categories**: Flexible food category management for food items

## 3. Database Schema Design

### 3.1 Core Entities

#### **FoodCourtTable**
```sql
food_court_tables {
  id: UUID (PK)
  table_number: VARCHAR
  qr_code: VARCHAR (UNIQUE)
  is_active: BOOLEAN DEFAULT true
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

#### **FoodCategory** (Dynamic Food Category System)
```sql
food_categories {
  id: UUID (PK)
  name: VARCHAR
  description: TEXT
  icon_url: VARCHAR [Optional icon for category display]
  color_code: VARCHAR [Optional color for UI theming]
  display_order: INTEGER [For controlling category order in menu]
  is_active: BOOLEAN DEFAULT true
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

#### **Merchant**
```sql
merchants {
  id: UUID (PK)
  name: VARCHAR
  description: TEXT
  logo_url: VARCHAR
  contact_phone: VARCHAR
  contact_email: VARCHAR
  operating_hours_start: TIME
  operating_hours_end: TIME
  is_active: BOOLEAN DEFAULT true
  display_order: INTEGER [For controlling merchant order in menu display]
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

#### **FoodItem**
```sql
food_items {
  id: UUID (PK)
  merchant_id: UUID (FK → merchants.id)
  food_category_id: UUID (FK → food_categories.id)
  name: VARCHAR
  description: TEXT
  price: DECIMAL(10,2)
  image_url: VARCHAR
  is_available: BOOLEAN DEFAULT true
  preparation_time_minutes: INTEGER DEFAULT 15
  display_order: INTEGER [For controlling item order in menu]
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

### 3.2 Order Management

#### **FoodOrder**
```sql
food_orders {
  id: UUID (PK)
  user_id: UUID (FK → users.id)
  food_court_table_id: UUID (FK → food_court_tables.id) [NULLABLE]
  order_number: VARCHAR (UNIQUE) [Format: FC-YYYYMMDD-XXXX]
  delivery_type: ENUM('self_pickup', 'table_delivery')
  special_instructions: TEXT
  total_amount: DECIMAL(10,2)
  status: ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')
  payment_status: ENUM('pending', 'paid', 'failed', 'refunded')
  payment_method: ENUM('card', 'e_wallet', 'cash')
  ordered_at: TIMESTAMP
  estimated_ready_at: TIMESTAMP
  completed_at: TIMESTAMP
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

#### **MerchantOrder**
```sql
merchant_orders {
  id: UUID (PK)
  food_order_id: UUID (FK → food_orders.id)
  merchant_id: UUID (FK → merchants.id)
  merchant_order_number: VARCHAR [Format: M{merchant_id}-{sequence}]
  subtotal_amount: DECIMAL(10,2)
  status: ENUM('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')
  estimated_ready_at: TIMESTAMP
  ready_at: TIMESTAMP
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

#### **OrderItem**
```sql
order_items {
  id: UUID (PK)
  merchant_order_id: UUID (FK → merchant_orders.id)
  food_item_id: UUID (FK → food_items.id)
  quantity: INTEGER
  unit_price: DECIMAL(10,2)
  total_price: DECIMAL(10,2)
  special_instructions: TEXT
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

### 3.3 Supporting Entities

#### **OrderStatusHistory**
```sql
order_status_history {
  id: UUID (PK)
  food_order_id: UUID (FK → food_orders.id)
  merchant_order_id: UUID (FK → merchant_orders.id) [NULLABLE]
  status: VARCHAR
  changed_by: UUID (FK → users.id) [NULLABLE]
  notes: TEXT
  created_at: TIMESTAMP
}
```

### 3.4 Key Relationships

- **FoodCourtTable** ↔ **FoodOrder** (1:N)
- **FoodCategory** ↔ **FoodItem** (1:N)
- **Merchant** ↔ **FoodItem** (1:N)
- **User** ↔ **FoodOrder** (1:N)
- **FoodOrder** ↔ **MerchantOrder** (1:N)
- **MerchantOrder** ↔ **OrderItem** (1:N)
- **FoodItem** ↔ **OrderItem** (1:N)

## 4. Recommended Module Structure

### 4.1 Separate Modules Approach (Recommended)

Following the existing codebase patterns, we'll use separate modules for different user roles and concerns:

```
src/
├── food-court/                      # Main public food court module
│   ├── entities/
│   │   ├── food-court-table.entity.ts
│   │   ├── food-category.entity.ts
│   │   ├── merchant.entity.ts
│   │   ├── food-item.entity.ts
│   │   ├── food-order.entity.ts
│   │   ├── merchant-order.entity.ts
│   │   ├── order-item.entity.ts
│   │   └── order-status-history.entity.ts
│   ├── dto/
│   │   ├── create-food-order.dto.ts
│   │   ├── update-order-status.dto.ts
│   │   ├── menu-response.dto.ts
│   │   └── table-info.dto.ts
│   ├── food-court.controller.ts     # Public endpoints (menu, orders)
│   ├── food-court.service.ts
│   └── food-court.module.ts
├── food-court-admin/                # Admin-specific module
│   ├── controllers/
│   │   ├── admin-food-categories.controller.ts
│   │   ├── admin-merchants.controller.ts
│   │   ├── admin-food-items.controller.ts
│   │   ├── admin-tables.controller.ts
│   │   └── admin-orders.controller.ts
│   ├── dto/
│   │   ├── create-food-category.dto.ts
│   │   ├── update-food-category.dto.ts
│   │   ├── create-merchant.dto.ts
│   │   ├── update-merchant.dto.ts
│   │   ├── create-food-item.dto.ts
│   │   ├── update-food-item.dto.ts
│   │   ├── create-table.dto.ts
│   │   └── update-table.dto.ts
│   ├── services/
│   │   ├── admin-food-categories.service.ts
│   │   ├── admin-merchants.service.ts
│   │   ├── admin-food-items.service.ts
│   │   ├── admin-tables.service.ts
│   │   └── admin-orders.service.ts
│   └── food-court-admin.module.ts
├── food-court-merchant/             # Merchant-specific module
│   ├── merchant.controller.ts       # Merchant dashboard endpoints
│   ├── merchant.service.ts
│   ├── dto/
│   │   ├── update-merchant-order-status.dto.ts
│   │   └── merchant-order-filter.dto.ts
│   └── food-court-merchant.module.ts
└── shared/                          # Shared utilities (existing)
    └── guards/
        ├── admin.guard.ts           # Admin role guard
        └── merchant.guard.ts        # Merchant role guard
```

### 4.2 Module Implementation Examples

#### **Public Food Court Controller**
```typescript
@ApiTags('Food Court - Public')
@Controller({
  path: 'food-court',
  version: '1',
})
export class FoodCourtController {
  constructor(private readonly foodCourtService: FoodCourtService) {}

  @Get('menu')
  @ApiOperation({ summary: 'Get full menu' })
  getMenu() {
    return this.foodCourtService.getFullMenu();
  }

  @Get('menu/:qrCode')
  @ApiOperation({ summary: 'Get menu by QR code with table identification' })
  getMenuByQR(@Param('qrCode') qrCode: string) {
    return this.foodCourtService.getMenuByQR(qrCode);
  }

  @Post('food-orders')
  @ApiOperation({ summary: 'Create new food order' })
  createOrder(@Body() createOrderDto: CreateFoodOrderDto) {
    return this.foodCourtService.createOrder(createOrderDto);
  }
}
```

#### **Admin Controllers**
```typescript
@ApiTags('Admin - Merchants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller({
  path: 'admin/merchants',
  version: '1',
})
export class AdminMerchantsController {
  constructor(private readonly adminMerchantsService: AdminMerchantsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new merchant' })
  create(@Body() createMerchantDto: CreateMerchantDto) {
    return this.adminMerchantsService.create(createMerchantDto);
  }

  @Get('admin/test')
  @ApiOperation({ summary: 'Admin merchants test endpoint' })
  adminTest(): { message: string } {
    return { message: 'Admin merchants module is working' };
  }
}
```

#### **Merchant Controller**
```typescript
@ApiTags('Merchant Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, MerchantGuard)
@Controller({
  path: 'merchants',
  version: '1',
})
export class MerchantController {
  constructor(private readonly merchantService: MerchantService) {}

  @Get(':merchantId/orders')
  @ApiOperation({ summary: 'Get merchant orders' })
  getMerchantOrders(@Param('merchantId') merchantId: string) {
    return this.merchantService.getOrders(merchantId);
  }

  @Patch(':merchantId/orders/:orderNumber/status')
  @ApiOperation({ summary: 'Update merchant order status' })
  updateOrderStatus(
    @Param('merchantId') merchantId: string,
    @Param('orderNumber') orderNumber: string,
    @Body() updateStatusDto: UpdateMerchantOrderStatusDto
  ) {
    return this.merchantService.updateOrderStatus(merchantId, orderNumber, updateStatusDto);
  }
}
```

### 4.3 Module Registration in App Module

```typescript
@Module({
  imports: [
    // ... existing modules
    FoodCourtModule,           // Public endpoints
    FoodCourtAdminModule,      # Admin endpoints
    FoodCourtMerchantModule,   # Merchant endpoints
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

### 4.4 Benefits of This Structure

- **Clean Separation**: Each module handles specific user roles and responsibilities
- **Consistent with Existing Pattern**: Follows your current modular approach (`auth/`, `fleet/`, `order/`)
- **Easy Security**: Apply different guards to entire modules
- **Scalable**: Easy to add new features without cluttering
- **Testable**: Each module can be tested independently
- **Maintainable**: Clear boundaries between different functionalities

## 5. Core Features Implementation

### 5.1 QR Code Flow with Table Support
1. User scans QR code on table
2. System identifies table and displays full menu organized by food categories
3. User selects items from multiple merchants
4. System creates unified order with merchant splits and table assignment
5. Order can be self-pickup or table delivery

### 5.2 API Versioning Strategy

The Food Court API follows the same versioning strategy as the existing application:

- **Versioning Type**: URI-based versioning
- **Version Prefix**: `api/v`
- **Current Version**: `v1`
- **URL Pattern**: `https://your-domain.com/api/v1/endpoint`

**Implementation in Controllers:**
```typescript
@Controller({
  path: 'food-categories',
  version: '1',
})
export class FoodCategoryController {
  // Controller methods
}
```

**Benefits:**
- Consistent with existing application architecture
- Clear version identification in URLs
- Easy to maintain backward compatibility
- Supports future version releases (v2, v3, etc.)

### 5.3 Key API Endpoints

#### Public Endpoints
- `GET /api/v1/menu` - Get full menu (all merchants organized by food categories)
- `GET /api/v1/menu/:qrCode` - Get menu by QR scan with table identification
- `GET /api/v1/food-categories` - Get all active food categories
- `GET /api/v1/food-categories/:categoryId/items` - Get food items by food category
- `GET /api/v1/merchants` - Get all active merchants
- `GET /api/v1/merchants/:merchantId/items` - Get items from specific merchant
- `GET /api/v1/tables/:tableId` - Get table information
- `POST /api/v1/food-orders` - Create new food order
- `GET /api/v1/food-orders/:orderId/status` - Get order status
- `GET /api/v1/food-orders/:orderId` - Get complete order details

#### Merchant Endpoints
- `GET /api/v1/merchants/:merchantId/orders` - Get merchant's orders
- `PATCH /api/v1/merchants/:merchantId/orders/:merchantOrderId/status` - Update merchant order status
- `GET /api/v1/merchants/:merchantId/orders/active` - Get active orders for merchant
- `GET /api/v1/merchants/:merchantId/items/by-food-category` - Get merchant's items grouped by food category

#### Admin Endpoints
- `POST /api/v1/admin/food-categories` - Create new food category
- `PUT /api/v1/admin/food-categories/:id` - Update food category
- `DELETE /api/v1/admin/food-categories/:id` - Delete food category (soft delete)
- `GET /api/v1/admin/food-categories` - Get all food categories (including inactive)
- `POST /api/v1/admin/merchants` - Add merchant
- `PUT /api/v1/admin/merchants/:id` - Update merchant
- `DELETE /api/v1/admin/merchants/:id` - Delete merchant (soft delete)
- `POST /api/v1/admin/merchants/:id/food-items` - Add food items
- `PUT /api/v1/admin/food-items/:id` - Update food item
- `DELETE /api/v1/admin/food-items/:id` - Delete food item (soft delete)
- `POST /api/v1/admin/tables` - Create new table with QR code
- `PUT /api/v1/admin/tables/:id` - Update table
- `DELETE /api/v1/admin/tables/:id` - Delete table (soft delete)
- `GET /api/v1/admin/tables` - Get all tables
- `GET /api/v1/admin/orders` - Get all orders overview

## 6. Simplified Implementation Strategy

### 6.1 Phase 1: MVP Setup
1. Create default food categories (Main Dish, Appetizer, Dessert, Beverage, Snack)
2. Set up merchants and food items with food categories
3. Create food court tables with QR codes
4. Basic menu display by QR scan with table identification organized by food categories

### 6.2 Phase 2: Order System
1. Implement order creation with merchant splitting and table assignment
2. Basic order status tracking
3. Simple merchant dashboard with food category filtering

### 6.3 Phase 3: Enhancements
1. Food category management interface for admins
2. Table management interface for admins
3. Real-time order updates
4. Better UI/UX with food category-based navigation
5. Order analytics by food category and table

### 6.4 Phase 4: Future Enhancements (Optional)
1. Add location-based features if needed
2. Advanced table management features
3. Integration with external delivery services

## 7. Database Optimizations

### 7.1 Essential Indexes
```sql
-- Essential indexes
CREATE INDEX idx_food_court_tables_qr_code ON food_court_tables(qr_code);
CREATE INDEX idx_food_orders_user_id ON food_orders(user_id);
CREATE INDEX idx_food_orders_table_id ON food_orders(food_court_table_id);
CREATE INDEX idx_merchant_orders_merchant_status ON merchant_orders(merchant_id, status);
CREATE INDEX idx_food_items_merchant_available ON food_items(merchant_id, is_available);
CREATE INDEX idx_food_items_food_category_id ON food_items(food_category_id);
CREATE INDEX idx_food_categories_active_order ON food_categories(is_active, display_order);
CREATE INDEX idx_merchants_active_order ON merchants(is_active, display_order);
```

### 7.2 Default Data Setup
```sql
-- Default food categories setup
INSERT INTO food_categories (id, name, description, display_order, is_active) VALUES
(uuid_generate_v4(), 'Main Dishes', 'Primary meals and entrees', 1, true),
(uuid_generate_v4(), 'Appetizers', 'Starters and small plates', 2, true),
(uuid_generate_v4(), 'Beverages', 'Drinks and refreshments', 3, true),
(uuid_generate_v4(), 'Desserts', 'Sweet treats and desserts', 4, true),
(uuid_generate_v4(), 'Snacks', 'Light bites and snacks', 5, true);
```

## 8. Implementation Benefits of Simplified Approach

### 8.1 Simplified Development Benefits
- **Faster MVP**: Focus on core ordering functionality
- **Easier Testing**: Fewer entities and relationships to manage
- **Simpler Logic**: Direct merchant-to-order relationships
- **Quick Launch**: Get food ordering working immediately

### 8.2 Dynamic Food Categories Benefits
- **Easy Management**: Add/remove food categories without code changes
- **Merchant Specific**: Each merchant can use different food categories
- **Seasonal Categories**: Add temporary food categories for special occasions
- **Visual Appeal**: Categories can have colors and icons

### 8.3 Business Benefits
- **Multi-vendor Support**: Multiple merchants in one platform
- **Order Analytics**: Track performance by merchant and category
- **Quick ROI**: Start taking orders immediately
- **Scalable**: Easy to add location features later if needed

## 9. Next Steps for Implementation

1. **Setup Food Categories**: Create default food categories and admin interface
2. **Setup Tables**: Create food court table management system with QR codes
3. **Setup Merchants**: Create merchant management system
4. **Food Items**: Add food item management with categories
5. **Menu API**: Implement QR code to menu display with table identification and food category organization
6. **Order System**: Build order creation with automatic merchant splitting and table assignment
7. **Merchant Dashboard**: Simple interface for merchants with food category filtering
8. **Admin Panel**: Complete admin interface for managing categories, tables, merchants, and food items
9. **Testing**: Test multi-merchant ordering scenarios with table identification and food categories
10. **Polish**: Improve UI/UX with food category-based navigation and table management

This approach combines the simplified multi-merchant ordering functionality with table management for a complete food court ordering system.