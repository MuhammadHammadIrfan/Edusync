import { createClient } from '@supabase/supabase-js';

// Extract Supabase URL and anon key from your DATABASE_URL
// Your DATABASE_URL: postgresql://postgres.wwhgknlpgczyaxibhnuh:2GGuKg386oHAUcXW@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require
// Supabase URL format: https://[project-ref].supabase.co
// Your project ref appears to be: wwhgknlpgczyaxibhnuh

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://wwhgknlpgczyaxibhnuh.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Use service role key for server-side operations (bypasses RLS)
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Create Supabase client for server-side operations (bypasses RLS)
export const supabase = createClient(
  supabaseUrl,
  supabaseServiceKey || supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    db: {
      schema: 'public',
    },
    global: {
      headers: {
        'x-application-name': 'EduSync',
      },
    },
  }
);

// Alternative: Create client that works with your existing auth
export const createSupabaseClient = () => {
  return createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);
};

export default supabase;
