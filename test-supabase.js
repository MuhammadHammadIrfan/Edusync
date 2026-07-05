// Test Supabase connection without Prisma port issues
const { config } = require('dotenv');
// Load from both .env and .env.local files
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testSupabaseConnection() {
  try {
    console.log('🔍 Testing Supabase connection...');
    console.log('🔑 Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log('🔑 Has Service Key:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);
    console.log('🔑 Has Anon Key:', !!process.env.SUPABASE_ANON_KEY);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error('❌ Missing Supabase credentials in .env.local');
      console.error(
        '💡 Please add your SUPABASE_SERVICE_ROLE_KEY and SUPABASE_ANON_KEY'
      );
      return;
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Test basic connection - let's first check what tables exist
    console.log('🔍 Checking available tables...');

    // Try to get schema information
    const { data: tables, error: schemaError } = await supabase
      .rpc('get_schema_tables')
      .limit(10);

    if (schemaError) {
      console.log(
        '⚠️ Could not get schema info, trying direct table access...'
      );

      // Try different possible table names
      const tablesToTry = [
        'departments',
        'Department',
        'admin',
        'Admin',
        'students',
        'Student',
      ];

      for (const tableName of tablesToTry) {
        console.log(`🔍 Trying table: ${tableName}`);
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);

        if (!error) {
          console.log(`✅ Found table: ${tableName}`);
          console.log('📊 Sample data:', data);
          break;
        } else {
          console.log(`❌ ${tableName}: ${error.message}`);
        }
      }
      return;
    }

    console.log('✅ Available tables:', tables);
    console.log('✅ Supabase connection successful!');
    console.log('📊 Sample data:', data);
    console.log('🎉 No more Prisma port blocking issues!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(
      '💡 Make sure you have added your Supabase API keys to .env.local'
    );
  }
}

testSupabaseConnection();
