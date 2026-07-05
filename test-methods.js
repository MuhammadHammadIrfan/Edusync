// Test different connection methods since tables exist but we can't access them
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function testDifferentMethods() {
  console.log('🔍 Testing different connection methods...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  console.log('🔑 Keys available:', {
    url: !!supabaseUrl,
    serviceKey: !!serviceKey,
    anonKey: !!anonKey,
  });

  // Method 1: Service role key with no auth config
  console.log('\n📋 Method 1: Service role (no auth config)');
  try {
    const supabase1 = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase1.from('Admin').select('*').limit(1);
    if (error) {
      console.log('❌ Method 1 failed:', error.message);
    } else {
      console.log('✅ Method 1 success:', data?.length || 0, 'records');
    }
  } catch (e) {
    console.log('❌ Method 1 error:', e.message);
  }

  // Method 2: Anon key
  console.log('\n📋 Method 2: Anon key');
  try {
    const supabase2 = createClient(supabaseUrl, anonKey);
    const { data, error } = await supabase2.from('Admin').select('*').limit(1);
    if (error) {
      console.log('❌ Method 2 failed:', error.message);
    } else {
      console.log('✅ Method 2 success:', data?.length || 0, 'records');
    }
  } catch (e) {
    console.log('❌ Method 2 error:', e.message);
  }

  // Method 3: Service role with db schema
  console.log('\n📋 Method 3: Service role with schema config');
  try {
    const supabase3 = createClient(supabaseUrl, serviceKey, {
      db: { schema: 'public' },
      auth: { persistSession: false },
    });
    const { data, error } = await supabase3.from('Admin').select('*').limit(1);
    if (error) {
      console.log('❌ Method 3 failed:', error.message);
    } else {
      console.log('✅ Method 3 success:', data?.length || 0, 'records');
    }
  } catch (e) {
    console.log('❌ Method 3 error:', e.message);
  }

  // Method 4: Try lowercase table names (common in PostgreSQL)
  console.log('\n📋 Method 4: Lowercase table names');
  try {
    const supabase4 = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase4.from('admin').select('*').limit(1);
    if (error) {
      console.log('❌ Method 4 failed:', error.message);
    } else {
      console.log('✅ Method 4 success:', data?.length || 0, 'records');
    }
  } catch (e) {
    console.log('❌ Method 4 error:', e.message);
  }

  // Method 5: Direct PostgreSQL query using Supabase RPC
  console.log('\n📋 Method 5: Raw SQL query');
  try {
    const supabase5 = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase5.rpc('get_table_count', {
      table_name: 'Admin',
    });
    if (error) {
      console.log('❌ Method 5 failed:', error.message);

      // Try direct SQL if RPC fails
      const { data: sqlData, error: sqlError } = await supabase5
        .from('Admin')
        .select('count(*)', { count: 'exact' });

      if (sqlError) {
        console.log('❌ Direct SQL also failed:', sqlError.message);
      } else {
        console.log('✅ Direct SQL success:', sqlData);
      }
    } else {
      console.log('✅ Method 5 success:', data);
    }
  } catch (e) {
    console.log('❌ Method 5 error:', e.message);
  }
}

testDifferentMethods();
