import { createClient } from '@supabase/supabase-js';

const CONTACT_GAIN_SUPABASE_URL = 'https://qqldhuodxvaimgocoycw.supabase.co';
const CONTACT_GAIN_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbGRodW9keHZhaW1nb2NveWN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwNDgxMDQsImV4cCI6MjA5OTYyNDEwNH0.bhjDAv5fWsN9Na2Iy1hoVH9hUphBfNASNTfvuftvqEI';

// Ignore stale NEXA AI and contactify-prod values while CONTACTIFY uses Contact gain.
const configuredUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const usingContactGain = !configuredUrl || configuredUrl.includes('qqldhuodxvaimgocoycw');
const supabaseUrl = usingContactGain ? configuredUrl || CONTACT_GAIN_SUPABASE_URL : CONTACT_GAIN_SUPABASE_URL;
const configuredKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabaseKey = usingContactGain ? configuredKey || CONTACT_GAIN_SUPABASE_ANON_KEY : CONTACT_GAIN_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
