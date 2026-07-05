// Test with service role key using exact table names
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testWithServiceRole() {
  console.log('🔍 Testing with service role key...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('URL:', supabaseUrl);
  console.log(
    'Service Key:',
    serviceKey ? serviceKey.substring(0, 20) + '...' : 'Missing'
  );

  // Create client with service role key
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    console.log('\n🔍 Testing exact table names from schema...');

    // Exact table names from your schema
    const tableNames = [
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
      'FacultyCourse',
      'ClassEnrollment',
      'CourseClass',
      'CourseSection',
      'EventAudience',
    ];

    let successCount = 0;

    for (const tableName of tableNames) {
      console.log(`📋 Trying: ${tableName}`);

      try {
        const { data, error, count } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });

        if (error) {
          console.log(`❌ ${tableName}: ${error.message}`);

          // Also try with double quotes
          const { data: data2, error: error2 } = await supabase
            .from(`"${tableName}"`)
            .select('*', { count: 'exact', head: true });

          if (error2) {
            console.log(`❌ "${tableName}": ${error2.message}`);
          } else {
            console.log(
              `✅ "${tableName}" (with quotes): ${count || 0} records`
            );
            successCount++;
          }
        } else {
          console.log(`✅ ${tableName}: ${count || 0} records`);
          successCount++;

          // If successful, try to get sample data
          if (successCount === 1) {
            const { data: sampleData, error: sampleError } = await supabase
              .from(tableName)
              .select('*')
              .limit(1);

            if (!sampleError && sampleData && sampleData.length > 0) {
              console.log(
                '📊 Sample columns:',
                Object.keys(sampleData[0]).join(', ')
              );
            }
          }
        }
      } catch (e) {
        console.log(`❌ ${tableName}: ${e.message}`);
      }
    }

    console.log(
      `\n📊 Results: ${successCount}/${tableNames.length} tables accessible`
    );

    if (successCount === 0) {
      console.log(
        '\n🔍 Let me try a different approach - checking if tables exist at all...'
      );

      // Try to list all tables
      const { data: allTables, error: listError } = await supabase.rpc(
        'get_schema',
        { schema_name: 'public' }
      );

      if (listError) {
        console.log('❌ Could not list tables:', listError.message);
        console.log('💡 The issue might be:');
        console.log('   1. Wrong API keys (check Supabase dashboard)');
        console.log('   2. API access restrictions in Supabase settings');
        console.log('   3. Database connection issues');
      } else {
        console.log('✅ Found schema info:', allTables);
      }
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testWithServiceRole();
