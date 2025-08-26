# User-Side Hotel Room Display Component Prompt

## Component Request

Create a React component for the user-facing side of the application to display hotel listings with multiple room types. The component should handle the new room type system implemented on the host side.

## Requirements

### Data Structure
The component should expect hotel listings with this structure:
```typescript
interface HotelListing {
  id: string
  title: string
  description: string
  location: string
  accommodation_type: 'hotel' | 'apartment' | 'villa' | etc.
  star_rating?: number
  check_in_time: string
  check_out_time: string
  amenities: string[]
  room_types: Array<{
    id: string
    type: string // e.g., 'deluxe', 'presidential', 'suite'
    quantity: number
    price: number
    description?: string
    images: string[] // Array of image URLs
  }>
  images: string[] // General hotel images
  price_per_night: number // Minimum room price
}
```

### Component Features

1. **Hotel Overview Section**
   - Hotel name, location, star rating
   - General hotel images carousel
   - Check-in/check-out times
   - Hotel amenities

2. **Room Types Display**
   - Grid/list view of available room types
   - Each room type card should show:
     - Room type name (formatted from value)
     - Image gallery (3 images max per room type)
     - Price per night
     - Number of rooms available
     - Room description
     - Individual booking button

3. **Room Type Formatting**
   - Convert room type values to readable names:
     - 'presidential' → 'Presidential Suite'
     - 'business_executive' → 'Business Executive Room'
     - 'honeymoon_suite' → 'Honeymoon Suite'
     - etc.

4. **Interactive Features**
   - Image galleries with navigation
   - Room type filtering
   - Price sorting (low to high, high to low)
   - Available rooms display
   - Book specific room type functionality

5. **Responsive Design**
   - Mobile-friendly layout
   - Touch-friendly image galleries
   - Collapsible room details on mobile

### Technical Specifications

- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **Images**: Responsive image galleries with lazy loading
- **State Management**: Local state for filters and UI interactions
- **Props**: Accept hotel listing data as props
- **Booking Integration**: Connect to booking API endpoints

### UI/UX Guidelines

1. **Visual Hierarchy**
   - Hotel overview at top
   - Room types in organized grid
   - Clear pricing display
   - Prominent booking buttons

2. **Image Handling**
   - Image carousels for each room type
   - Lightbox/modal for full-size viewing
   - Loading states and error handling
   - Optimized image delivery

3. **User Flow**
   - Easy room type comparison
   - Clear pricing information
   - Smooth booking process
   - Mobile-optimized experience

### API Integration

The component should integrate with these endpoints:
- `GET /api/stays/[id]` - Fetch hotel details
- `POST /api/bookings` - Create room booking
- `GET /api/stays/availability` - Check room availability

### Example Usage
```tsx
<HotelDetailsComponent 
  hotelId="hotel-123"
  checkIn={selectedCheckIn}
  checkOut={selectedCheckOut}
  guests={numberOfGuests}
/>
```

## Implementation Notes

- Handle cases where `room_types` might be empty (legacy listings)
- Fallback to single pricing for non-hotel accommodations
- Error boundaries for image loading failures
- Accessibility features for screen readers
- SEO optimization with proper meta tags

This component should provide a comprehensive hotel browsing experience that matches the functionality of the host-side room type management system.
