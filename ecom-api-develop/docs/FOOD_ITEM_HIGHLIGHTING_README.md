# Food Item Highlighting Feature

This document describes the food item highlighting functionality that has been added to the food court API.

## Overview

The highlighting feature allows administrators to mark certain food items as "highlighted" to make them more prominent in the menu display. This is useful for promoting special dishes, popular items, or seasonal offerings.

## Database Changes

### New Field Added to `food_items` Table

- **Field**: `is_highlighted`
- **Type**: `boolean`
- **Default**: `false`
- **Description**: Indicates whether a food item should be highlighted in the menu

## API Endpoints

### 1. Get All Highlighted Food Items

```
GET /v1/food-court/food-items/highlighted
```

**Description**: Retrieves all food items that are currently highlighted, available, and belong to active merchants.

**Response**: Array of `FoodItem` objects with full details including merchant and category information.

**Example Response**:
```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Pho Bo",
    "description": "Traditional Vietnamese beef noodle soup",
    "price": 85000,
    "is_highlighted": true,
    "is_available": true,
    "merchant": {
      "id": "merchant-id",
      "name": "Pho Saigon"
    },
    "food_category": {
      "id": "category-id",
      "name": "Main Dishes"
    }
  }
]
```

### 2. Highlight a Food Item

```
PATCH /v1/food-court/food-items/:id/highlight
```

**Description**: Marks a food item as highlighted.

**Authentication**: Requires JWT token

**Parameters**:
- `id` (path): UUID of the food item

**Response**: Updated `FoodItem` object

### 3. Remove Highlight from Food Item

```
PATCH /v1/food-court/food-items/:id/unhighlight
```

**Description**: Removes the highlight status from a food item.

**Authentication**: Requires JWT token

**Parameters**:
- `id` (path): UUID of the food item

**Response**: Updated `FoodItem` object

### 4. Toggle Highlight Status

```
PATCH /v1/food-court/food-items/:id/toggle-highlight
```

**Description**: Toggles the highlight status of a food item (highlight if not highlighted, unhighlight if highlighted).

**Authentication**: Requires JWT token

**Parameters**:
- `id` (path): UUID of the food item

**Response**: Updated `FoodItem` object

### 5. Enhanced Food Items Filtering

The existing `GET /v1/food-court/food-items` endpoint now supports filtering by highlight status:

```
GET /v1/food-court/food-items?isHighlighted=true
```

**New Query Parameter**:
- `isHighlighted` (optional): `boolean` - Filter by highlight status

## Entity Updates

### FoodItem Entity

The `FoodItem` entity now includes:

```typescript
@Column({ default: false })
@ApiProperty({
  example: false,
  description: 'Whether the food item is highlighted in the menu',
})
is_highlighted: boolean;
```

### DTOs Updated

- `CreateFoodItemDto`: Added optional `is_highlighted` field
- `UpdateFoodItemDto`: Inherits the `is_highlighted` field from `CreateFoodItemDto`

## Service Methods

### New Service Methods in `FoodCourtService`

1. **`getHighlightedFoodItems()`**: Returns all highlighted food items
2. **`highlightFoodItem(id: string)`**: Highlights a specific food item
3. **`unhighlightFoodItem(id: string)`**: Removes highlight from a food item
4. **`toggleFoodItemHighlight(id: string)`**: Toggles highlight status

### Enhanced Existing Methods

- **`findAllFoodItems()`**: Now accepts `isHighlighted` parameter for filtering
- **`getMenuByMerchant()`**: Now includes `is_highlighted` field in the response

## Seed Data

The seed data has been updated to include some highlighted food items as examples:

- **Pho Bo** (Pho Saigon) - Highlighted
- **Banh Mi Thit Nuong** (Banh Mi Express) - Highlighted
- **Mango Smoothie** (Fresh Juice Bar) - Highlighted

## Usage Examples

### Frontend Implementation Suggestions

1. **Menu Display**: Show highlighted items with special styling (e.g., star icon, different background color, "Featured" badge)

2. **Highlighted Items Section**: Create a dedicated section showing only highlighted items

3. **Admin Panel**: Provide toggle buttons for administrators to highlight/unhighlight items

### API Usage Examples

```javascript
// Get all highlighted items
const highlightedItems = await fetch('/v1/food-court/food-items/highlighted');

// Highlight an item (admin only)
await fetch(`/v1/food-court/food-items/${itemId}/highlight`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Get all items with highlight status
const allItems = await fetch('/v1/food-court/food-items?isHighlighted=true');
```

## Database Migration

Since the project uses TypeORM with `synchronize: true`, the new `is_highlighted` column will be automatically added to the `food_items` table when the application starts.

## Testing

To test the functionality:

1. Start the application: `npm run start:dev`
2. Use the Swagger UI at `/api` to test the endpoints
3. Seed the database: `npm run seed` (includes highlighted items)
4. Test the various highlighting endpoints with appropriate authentication

## Security

- All modification endpoints (highlight, unhighlight, toggle) require JWT authentication
- Only the read endpoint for getting highlighted items is public
- Proper validation ensures only existing food items can be highlighted