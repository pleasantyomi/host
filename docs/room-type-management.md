# Hotel Room Type Management System

## Overview
The enhanced listing system now supports comprehensive hotel management with multiple room types, individual pricing, and dedicated images for each room type.

## Features

### 🏨 Multi-Room Type Support
- Hotels can have unlimited room types
- Each room type has independent pricing and availability
- Individual image galleries for each room type (up to 3 images per room type)

### 📸 Room Type Images
- **Per Room Type**: Each room type can have its own image gallery
- **Limit**: Up to 3 images per room type
- **Upload**: Uses Cloudinary for secure image hosting
- **Management**: Easy add/remove functionality with hover effects

### 💰 Flexible Pricing
- Individual pricing per room type
- Quantity management for each room type
- Automatic total room calculation
- Minimum price display for listing overview

## Room Types Available

### Standard Categories
- Standard Room
- Superior Room  
- Deluxe Room
- Premium Room
- Luxury Room

### Suites & Special Rooms
- Studio
- Junior Suite
- Suite
- Executive Suite
- Business Suite
- Business Executive
- Signature Room
- Platinum Room
- Royal Suite
- Presidential Suite
- Penthouse Suite

### Specialized Accommodations
- Honeymoon Suite
- Family Room
- Connecting Rooms
- Accessible Room
- Club Room
- Cabana
- Villa
- Cottage
- Bungalow
- Loft
- Hotel Apartment
- Hotel Residence
- Extended Stay Room

## Data Structure

### Room Type Object
```typescript
{
  id: string           // Unique identifier
  type: string         // Room type from available options
  quantity: number     // Number of rooms of this type
  price: number        // Price per night in Naira
  description?: string // Optional room description
  images: string[]     // Array of image URLs (max 3)
}
```

### Database Storage
- **Main Images**: Stored in `stays.images` (general hotel images)
- **Room Types**: Stored in `stays.room_types` as JSONB array
- **Pricing**: Minimum room price stored in `stays.price_per_night` for compatibility

## Usage Flow

### For Hotel Listings:
1. Select "Hotel" as accommodation type
2. System automatically adds first room type
3. Configure each room type:
   - Select room category
   - Set quantity available
   - Set price per night
   - Upload 1-3 images
   - Add optional description
4. Add more room types as needed
5. Submit listing

### For Other Accommodations:
- Traditional single-unit pricing remains unchanged
- Standard image upload for property

## API Integration

### Request Format
```json
{
  "type": "stays",
  "accommodation_type": "hotel",
  "room_types": [
    {
      "id": "room_1234567890",
      "type": "deluxe",
      "quantity": 10,
      "price": 35000,
      "description": "Spacious deluxe rooms with city view",
      "images": ["url1", "url2", "url3"]
    }
  ]
}
```

### Database Migrations Required
1. `009_update_room_types.sql` - Updates room type constraints
2. `010_add_room_types_column.sql` - Adds room_types JSONB column

## Benefits

### For Hosts
- **Flexibility**: Manage multiple room categories in one listing
- **Visual Appeal**: Showcase different room types with dedicated images
- **Pricing Control**: Set individual prices for different room categories
- **Inventory Management**: Track availability for each room type

### For Guests
- **Clear Choices**: See exactly what room types are available
- **Visual Information**: View images specific to each room type
- **Price Transparency**: Compare prices across room categories
- **Better Booking Experience**: Make informed decisions

## Technical Notes

### Validation
- At least one room type required for hotels
- Each room type must have: type, quantity > 0, price > 0, and at least 1 image
- Images limited to 3 per room type to maintain performance

### Performance
- Images uploaded to Cloudinary for optimized delivery
- JSONB storage for efficient room type queries
- Indexed room_types column for fast searches

### Backward Compatibility
- Non-hotel accommodations work as before
- Legacy single room type data structure still supported
- Automatic migration path for existing listings
