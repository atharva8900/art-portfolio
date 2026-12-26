-- Add rush_fee column to commissions table for persisting rush order fees
ALTER TABLE public.commissions
ADD COLUMN IF NOT EXISTS rush_fee NUMERIC DEFAULT 0;
