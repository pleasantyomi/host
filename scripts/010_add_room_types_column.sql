-- Migration: Add room_types column for hotel listings with multiple room types
-- This migration adds support for storing multiple room types with individual pricing

DO $$
BEGIN
  -- Add room_types column to store array of room type objects
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'stays' AND column_name = 'room_types') THEN
    ALTER TABLE stays ADD COLUMN room_types JSONB;
  END IF;

  -- Create index for better performance on room_types queries
  CREATE INDEX IF NOT EXISTS idx_stays_room_types ON stays USING GIN(room_types);

  -- Add comment to document the new column
  COMMENT ON COLUMN stays.room_types IS 'JSON array of room types for hotels with individual pricing: [{"id": "string", "type": "standard", "quantity": 5, "price": 25000, "description": "Optional description"}]';

END $$;

-- Update RLS policies to include room_types column (if needed)
-- The existing policies should already cover this as it's just a new column
