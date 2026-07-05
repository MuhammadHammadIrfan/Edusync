// Test with anon key instead of service role (since RLS is disabled)
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testWithAnonKey() {
  console.log('🔍 Testing with anon key (RLS is disabled)...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  console.log('URL:', supabaseUrl);
  console.log(
    'Anon Key:',
    anonKey ? anonKey.substring(0, 20) + '...' : 'Missing'
  );

  if (!supabaseUrl || !anonKey || anonKey.includes('your-anon-key-here')) {
    console.log(
      '❌ Please update .env.local with real API keys from .env file'
    );
    return;
  }

  // Create client with anon key
  const supabase = createClient(supabaseUrl, anonKey);

  try {
    console.log('\n🔍 Testing with anon key...');

    // Using exact table names from your schema
    const tableNamesToTry = [
      'Admin',
      'Faculty',
      'Student',
      'Department',
      'Class',
      'Section',
      'Course',
      'Attendance',
      'ClassSchedule',
      'LeaveRequest',
      'Message',
      'Event',
      'Invoice',
    ];

    for (const tableName of tableNamesToTry) {
      console.log(`📋 Trying: ${tableName}`);

      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

      if (!error) {
        console.log(
          `✅ SUCCESS! Table found: ${tableName} (${count || 0} records)`
        );

        // Try to get actual data
        const { data: actualData, error: dataError } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);

        if (!dataError && actualData.length > 0) {
          console.log('📊 Sample data columns:', Object.keys(actualData[0]));
        }

        return tableName; // Return the working table name
      } else {
        console.log(`❌ ${tableName}: ${error.message}`);
      }
    }

    console.log('\n❌ No tables accessible with anon key either');
    console.log('💡 Please share the exact table names from your SQL query');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testWithAnonKey();
