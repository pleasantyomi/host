-- Migration: Update room_type constraint to include comprehensive hotel room types
-- This migration expands the allowed room types for hotel listings

DO $$
BEGIN
  -- Drop the existing constraint
  IF EXISTS (SELECT 1 FROM information_schema.constraint_column_usage WHERE constraint_name = 'stays_room_type_check') THEN
    ALTER TABLE stays DROP CONSTRAINT stays_room_type_check;
  END IF;

  -- Add the new expanded constraint with all room types
  ALTER TABLE stays ADD CONSTRAINT stays_room_type_check 
    CHECK (room_type IN (
      'standard', 'superior', 'deluxe', 'premium', 'luxury', 'studio', 
      'junior_suite', 'suite', 'executive_suite', 'business_suite', 
      'business_executive', 'signature', 'platinum', 'royal', 
      'presidential', 'penthouse', 'honeymoxon_suite', 'family_room', 
      'connecting_rooms', 'accessible_room', 'club_room', 'cabana', 
      'villa', 'cottage', 'bungalow', 'loft', 'apartment', 'residence', 
      'extended_stay', 'single', 'double', 'family'
    ));
END $$;

-- Add comment to document the change
COMMENT ON CONSTRAINT stays_room_type_check ON stays IS 'Comprehensive room types including standard rooms, suites, luxury categories, and special accommodations';
