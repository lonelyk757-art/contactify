import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://umdpipsprvotdlfmprdq.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVtZHBpcHNwcnZvdGRsZm1wcmRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYyMjgwNTEsImV4cCI6MjEwMTgwNDA1MX0.9JNowiFAEMfhBW7znteUGpszzi0pnQL9xNJs6pBdxPA';

export const supabase = createClient(supabaseUrl, supabaseKey);
