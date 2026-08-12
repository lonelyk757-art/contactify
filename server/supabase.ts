import { createClient } from '@supabase/supabase-js';

const FRESH_SUPABASE_URL = 'https://kzkhlqegevkzeoxowyjk.supabase.co';
const FRESH_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6a2hscWVnZXZremVveG93eWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1NjEyNDUsImV4cCI6MjEwMjEzNzI0NX0.L2ZEZeLcg2ovveUvdL8Dx1QSrPxkZTkKIEyher_dN7c';

// Ignore stale NEXA AI values that may still exist in Vercel while the project is migrated.
const configuredUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const usingFreshProject = !configuredUrl || configuredUrl.includes('kzkhlqegevkzeoxowyjk');
const supabaseUrl = usingFreshProject ? configuredUrl || FRESH_SUPABASE_URL : FRESH_SUPABASE_URL;
const configuredKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabaseKey = usingFreshProject ? configuredKey || FRESH_SUPABASE_ANON_KEY : FRESH_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
