// Diagnose Supabase setup and help migrate from Prisma
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function diagnoseSupabase() {
  try {
    console.log('🔍 Diagnosing Supabase setup...');

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    console.log('🔍 1. Testing basic authentication...');

    // Test with a simple query that should always work
    const { data: authTest, error: authError } =
      await supabase.auth.getSession();

    if (authError) {
      console.log('⚠️ Auth test result:', authError.message);
    } else {
      console.log('✅ Authentication working');
    }

    console.log('🔍 2. Testing system tables access...');

    // Try to access system information
    const { data: version, error: versionError } = await supabase
      .from('pg_version')
      .select('*')
      .limit(1);

    if (versionError) {
      console.log('⚠️ System table access:', versionError.message);
    } else {
      console.log('✅ System access working');
    }

    console.log('🔍 3. Checking table existence with SQL...');

    // Use raw SQL to check what tables exist
    const { data: tableCheck, error: tableError } = await supabase.rpc(
      'exec_sql',
      {
        sql: `
        SELECT table_name, table_schema 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE';
      `,
      }
    );

    if (tableError) {
      console.log('❌ Could not check tables:', tableError.message);
      console.log(
        '💡 This suggests your database might be empty or RLS is too restrictive'
      );

      console.log(
        '\n🚀 SOLUTION: You need to migrate your Prisma schema to Supabase'
      );
      console.log('📋 Steps to fix this:');
      console.log(
        '1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/wwhgknlpgczyaxibhnuh'
      );
      console.log('2. Go to SQL Editor');
      console.log('3. Run your Prisma migration SQL to create tables');
      console.log('4. Or use the Table Editor to create tables manually');
      console.log(
        '5. Disable RLS on tables for now: ALTER TABLE "YourTable" DISABLE ROW LEVEL SECURITY;'
      );
    } else {
      console.log('✅ Found tables:', tableCheck);
    }
  } catch (error) {
    console.error('❌ Diagnosis failed:', error.message);
  }
}

diagnoseSupabase();
