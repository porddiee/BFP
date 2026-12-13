-- Allow contact-only personnel profiles without creating a Supabase Auth user.
-- Run this once in the Supabase SQL Editor for existing databases.
ALTER TABLE profiles ALTER COLUMN user_id DROP NOT NULL;
