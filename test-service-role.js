// Test Supabase connection with service role bypass
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testServiceRoleBypass() {
  console.log('🔍 Testing Supabase with service role bypass...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('URL:', supabaseUrl);
  console.log(
    'Service Key:',
    serviceKey ? serviceKey.substring(0, 20) + '...' : 'Missing'
  );

  // Create client with service role and specific options
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
      },
    },
  });

  try {
    // Test 1: Try to get basic database info
    console.log('\n🔍 Test 1: Database connection test');
    const { data: dbTest, error: dbError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(5);

    if (dbError) {
      console.log('❌ Database info failed:', dbError.message);
    } else {
      console.log('✅ Database connection working');
      console.log(
        '📊 Found tables:',
        dbTest?.map((t) => t.table_name).join(', ')
      );
    }

    // Test 2: Try raw SQL query
    console.log('\n🔍 Test 2: Raw SQL query');
    const { data: sqlData, error: sqlError } = await supabase.rpc('version');

    if (sqlError) {
      console.log('❌ SQL query failed:', sqlError.message);
    } else {
      console.log('✅ SQL query working:', sqlData);
    }

    // Test 3: Try a simple select on potential table names
    console.log('\n🔍 Test 3: Testing common table names');
    const tableNamesToTry = ['users', 'User', 'admin', 'Admin'];

    for (const tableName of tableNamesToTry) {
      const { data, error } = await supabase
        .from(tableName)
        .select('count(*)', { count: 'exact', head: true });

      if (!error) {
        console.log(`✅ Found table: ${tableName} (${data} records)`);
        break;
      } else {
        console.log(`❌ ${tableName}: ${error.message}`);
      }
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testServiceRoleBypass();
