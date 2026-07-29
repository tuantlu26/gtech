# QR Merchants API

## Overview

The QR Merchants API endpoint provides complete menu data for a food court table based on its QR code. This endpoint is designed to be used by customers who scan a QR code at their table to view the full menu with all merchants, categories, and food items.

## Endpoint

```
GET /api/v1/food-court/merchants/qr/{qrCode}
```

## Parameters

| Parameter | Type   | Required | Description                    | Example         |
|-----------|--------|----------|--------------------------------|-----------------|
| qrCode    | string | Yes      | QR code from the table         | QR-T001-XYZ123  |

## Response Structure

The API returns a comprehensive response containing:

### Table Information
- Table details based on the QR code
- Includes table number, QR code, and active status

### Categories
- All active food categories
- Includes category details like name, description, icon, color, and display order

### Merchants with Menu
- All active merchants
- Each merchant includes their categories with food items
- Only categories with available food items are included
- Only available food items are included

## Response Example

```json
{
  "table": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "table_number": "T-001",
    "qr_code": "QR-T001-XYZ123",
    "is_active": true
  },
  "categories": [
    {
      "id": "cat-1",
      "name": "Main Dishes",
      "description": "Primary meals and entrees",
      "icon_url": "https://example.com/icons/main-dishes.png",
      "color_code": "#FF5722",
      "display_order": 1,
      "is_active": true
    },
    {
      "id": "cat-2",
      "name": "Beverages",
      "description": "Drinks and refreshments",
      "icon_url": "https://example.com/icons/beverages.png",
      "color_code": "#2196F3",
      "display_order": 2,
      "is_active": true
    }
  ],
  "merchants": [
    {
      "id": "merchant-1",
      "name": "Delicious Food Co.",
      "description": "Authentic Vietnamese cuisine with fresh ingredients",
      "cover_image": {
        "id": "img-1",
        "originalName": "cover.jpg",
        "sizes": {
          "thumbnail": "https://example.com/images/cover_thumbnail.jpg",
          "small": "https://example.com/images/cover_small.jpg",
          "medium": "https://example.com/images/cover_medium.jpg",
          "large": "https://example.com/images/cover_large.jpg",
          "original": "https://example.com/images/cover_original.jpg"
        },
        "uploadedAt": "2024-01-01T00:00:00Z"
      },
      "logo_image": null,
      "contact_phone": "+84901234567",
      "operating_hours_start": "08:00:00",
      "operating_hours_end": "22:00:00",
      "display_order": 1,
      "categories": [
        {
          "id": "cat-1",
          "name": "Main Dishes",
          "description": "Primary meals and entrees",
          "icon_url": "https://example.com/icons/main-dishes.png",
          "color_code": "#FF5722",
          "display_order": 1,
          "is_active": true,
          "food_items": [
            {
              "id": "item-1",
              "name": "Pho Bo",
              "description": "Traditional Vietnamese beef noodle soup",
              "price": 85000,
              "image_url": "https://example.com/images/pho-bo.jpg",
              "images": [
                {
                  "id": "img-2",
                  "originalName": "pho-bo.jpg",
                  "sizes": {
                    "thumbnail": "https://example.com/images/pho-bo_thumbnail.jpg",
                    "small": "https://example.com/images/pho-bo_small.jpg",
                    "medium": "https://example.com/images/pho-bo_medium.jpg",
                    "large": "https://example.com/images/pho-bo_large.jpg",
                    "original": "https://example.com/images/pho-bo_original.jpg"
                  },
                  "uploadedAt": "2024-01-01T00:00:00Z"
                }
              ],
              "is_available": true,
              "preparation_time_minutes": 15,
              "display_order": 1,
              "is_highlighted": false
            }
          ]
        },
        {
          "id": "cat-2",
          "name": "Beverages",
          "description": "Drinks and refreshments",
          "icon_url": "https://example.com/icons/beverages.png",
          "color_code": "#2196F3",
          "display_order": 2,
          "is_active": true,
          "food_items": [
            {
              "id": "item-2",
              "name": "Vietnamese Coffee",
              "description": "Strong coffee with condensed milk",
              "price": 25000,
              "image_url": "https://example.com/images/coffee.jpg",
              "images": null,
              "is_available": true,
              "preparation_time_minutes": 5,
              "display_order": 1,
              "is_highlighted": true
            }
          ]
        }
      ]
    }
  ]
}
```

## Error Responses

### 404 Not Found
Returned when the QR code is invalid or the table is inactive.

```json
{
  "statusCode": 404,
  "message": "Table not found or inactive",
  "error": "Not Found"
}
```

## Features

### Data Filtering
- **Active Only**: Only active merchants, categories, and available food items are returned
- **Smart Categorization**: Categories are only included if they have available food items for the merchant
- **Proper Ordering**: All data is returned in the correct display order

### Image Support
- **Multiple Sizes**: Images are provided in multiple sizes (thumbnail, small, medium, large, original)
- **WebP Support**: Images can be generated in WebP format for better performance
- **Fallback**: Legacy `image_url` field is maintained for backward compatibility

### Highlighting
- **Featured Items**: Food items can be marked as highlighted for promotional purposes
- **Visual Indicators**: Highlighted items can be displayed prominently in the UI

## Use Cases

1. **Customer Menu Browsing**: Customers scan QR code to view complete menu
2. **Mobile Ordering**: Frontend applications can use this data to build ordering interfaces
3. **Menu Display**: Digital menu boards can consume this API for real-time menu updates
4. **Analytics**: Track which items are viewed most frequently per table

## Performance Considerations

- The API uses efficient database queries with proper relations
- Only necessary data is selected to minimize response size
- Inactive items are filtered at the database level for better performance
- Response is structured for easy frontend consumption without additional processing

## Related Endpoints

- `GET /api/v1/food-court/merchants` - Get all merchants
- `GET /api/v1/food-court/merchants/{id}/menu` - Get menu for specific merchant
- `GET /api/v1/food-court/categories` - Get all categories
- `GET /api/v1/food-court/food-items` - Get all food items