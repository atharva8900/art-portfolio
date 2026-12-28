-- Add full_portrait column to commissions table (replaces timelapse_recording for new bookings)
ALTER TABLE public.commissions
ADD COLUMN IF NOT EXISTS full_portrait BOOLEAN DEFAULT FALSE;
