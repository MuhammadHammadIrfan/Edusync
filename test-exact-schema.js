// Test Supabase with exact table names from your schema
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testExactSchema() {
  console.log('🔍 Testing with exact Prisma schema table names...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // Use service role key which should bypass RLS
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Table names from your Prisma schema
  const tablesToTest = [
    'Student',
    'Faculty',
    'Admin',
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
    'FacultyCourse',
    'Enrollment',
  ];

  console.log('🔍 Testing all table names from Prisma schema...\n');

  let successCount = 0;
  const workingTables = [];

  for (const tableName of tablesToTest) {
    try {
      console.log(`📋 Testing: ${tableName}`);

      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true }); // Just get count, not data

      if (error) {
        console.log(`  ❌ ${tableName}: ${error.message}`);
      } else {
        console.log(`  ✅ ${tableName}: ${count || 0} records`);
        successCount++;
        workingTables.push(tableName);
      }
    } catch (e) {
      console.log(`  ❌ ${tableName}: ${e.message}`);
    }
  }

  console.log(
    `\n📊 Results: ${successCount}/${tablesToTest.length} tables accessible`
  );

  if (workingTables.length > 0) {
    console.log('✅ Working tables:', workingTables.join(', '));

    // Test querying data from the first working table
    const testTable = workingTables[0];
    console.log(`\n🔍 Testing data query on ${testTable}...`);

    const { data, error } = await supabase.from(testTable).select('*').limit(1);

    if (error) {
      console.log(`❌ Data query failed: ${error.message}`);
    } else {
      console.log(`✅ Data query success:`, data?.[0] || 'No data');
    }
  } else {
    console.log('❌ No tables accessible - RLS might be blocking access');
    console.log('💡 Try disabling RLS on your tables in Supabase dashboard');
    console.log(
      '💡 SQL: ALTER TABLE "YourTableName" DISABLE ROW LEVEL SECURITY;'
    );
  }
}

testExactSchema();
