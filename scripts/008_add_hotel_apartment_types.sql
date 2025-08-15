-- Migration: Add hotel/apartment types and room categories to stays table
-- This adds support for different accommodation types and room categories

-- Add new columns to stays table for accommodation types and room management
DO $$
BEGIN
  -- Add accommodation_type column (hotel, apartment, villa, etc.)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'accommodation_type') THEN
    ALTER TABLE stays ADD COLUMN accommodation_type TEXT NOT NULL DEFAULT 'apartment';
    ALTER TABLE stays ADD CONSTRAINT stays_accommodation_type_check 
      CHECK (accommodation_type IN ('hotel', 'apartment', 'villa', 'guest_house', 'hostel', 'resort'));
  END IF;

  -- Add state column (separate from location for better filtering)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'state') THEN
    ALTER TABLE stays ADD COLUMN state TEXT;
  END IF;

  -- Add columns specific to hotels
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'room_type') THEN
    ALTER TABLE stays ADD COLUMN room_type TEXT;
    ALTER TABLE stays ADD CONSTRAINT stays_room_type_check 
      CHECK (room_type IN ('standard', 'deluxe', 'premium', 'suite', 'presidential', 'single', 'double', 'family'));
  END IF;

  -- Add total rooms available (for hotels)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'total_rooms') THEN
    ALTER TABLE stays ADD COLUMN total_rooms INTEGER DEFAULT 1;
  END IF;

  -- Add hotel-specific amenities
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'hotel_amenities') THEN
    ALTER TABLE stays ADD COLUMN hotel_amenities TEXT[];
  END IF;

  -- Add check-in/check-out times
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'check_in_time') THEN
    ALTER TABLE stays ADD COLUMN check_in_time TIME DEFAULT '14:00';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'check_out_time') THEN
    ALTER TABLE stays ADD COLUMN check_out_time TIME DEFAULT '11:00';
  END IF;

  -- Add room size information
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'room_size_sqm') THEN
    ALTER TABLE stays ADD COLUMN room_size_sqm INTEGER;
  END IF;

  -- Add star rating for hotels
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'star_rating') THEN
    ALTER TABLE stays ADD COLUMN star_rating INTEGER CHECK (star_rating >= 1 AND star_rating <= 5);
  END IF;

  -- Add pricing for different room types (for hotels with multiple room types)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'room_pricing') THEN
    ALTER TABLE stays ADD COLUMN room_pricing JSONB; -- Store different room type prices
  END IF;

END $$;

-- Update existing rows to have default accommodation_type
UPDATE stays 
SET accommodation_type = 'apartment' 
WHERE accommodation_type IS NULL;

-- Create index for better performance on accommodation_type queries
CREATE INDEX IF NOT EXISTS idx_stays_accommodation_type ON stays(accommodation_type);
CREATE INDEX IF NOT EXISTS idx_stays_state ON stays(state);
CREATE INDEX IF NOT EXISTS idx_stays_room_type ON stays(room_type);

-- Update RLS policies to include new columns
DROP POLICY IF EXISTS "Anyone can view available stays" ON stays;
CREATE POLICY "Anyone can view available stays" ON stays
  FOR SELECT USING (is_available = true AND status = 'active');

-- Add comment to table for documentation
COMMENT ON TABLE stays IS 'Accommodation listings including hotels, apartments, villas, etc.';
COMMENT ON COLUMN stays.accommodation_type IS 'Type of accommodation: hotel, apartment, villa, guest_house, hostel, resort';
COMMENT ON COLUMN stays.room_type IS 'For hotels: standard, deluxe, premium, suite, presidential. For apartments: single, double, family';
COMMENT ON COLUMN stays.total_rooms IS 'Number of rooms available (for hotels) or 1 for apartments';
COMMENT ON COLUMN stays.hotel_amenities IS 'Hotel-specific amenities like pool, gym, spa, restaurant, etc.';
COMMENT ON COLUMN stays.room_pricing IS 'JSON object storing pricing for different room types in hotels';
