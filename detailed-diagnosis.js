// Detailed error diagnostics for Supabase connection
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function detailedDiagnosis() {
  console.log('🔍 Detailed Supabase diagnosis...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  console.log('Environment check:');
  console.log('- URL:', supabaseUrl);
  console.log('- Service Key length:', serviceKey?.length || 'Missing');
  console.log('- Anon Key length:', anonKey?.length || 'Missing');

  // Test 1: Basic connection with service role
  console.log('\n🔍 Test 1: Service role connection');
  const supabaseService = createClient(supabaseUrl, serviceKey);

  try {
    // Try the simplest possible query
    const { data, error, status, statusText } = await supabaseService
      .from('Admin')
      .select('id')
      .limit(1);

    console.log('Response details:');
    console.log('- Status:', status);
    console.log('- Status Text:', statusText);
    console.log('- Error:', error);
    console.log('- Data:', data);

    if (error) {
      console.log('- Error code:', error.code);
      console.log('- Error details:', error.details);
      console.log('- Error hint:', error.hint);
      console.log('- Error message:', error.message);
    }
  } catch (e) {
    console.log('Caught exception:', e.message);
    console.log('Stack:', e.stack);
  }

  // Test 2: Try with anon key
  console.log('\n🔍 Test 2: Anon key connection');
  const supabaseAnon = createClient(supabaseUrl, anonKey);

  try {
    const { data, error, status } = await supabaseAnon
      .from('Admin')
      .select('id')
      .limit(1);

    console.log('Anon key response:');
    console.log('- Status:', status);
    console.log('- Error:', error?.message || 'No error');
    console.log('- Data:', data?.length || 0, 'records');
  } catch (e) {
    console.log('Anon key exception:', e.message);
  }

  // Test 3: Check if it's a network/URL issue
  console.log('\n🔍 Test 3: Basic HTTP check');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
      },
    });

    console.log('HTTP response:');
    console.log('- Status:', response.status);
    console.log('- Status Text:', response.statusText);
    console.log('- Headers:', Object.fromEntries(response.headers.entries()));

    const text = await response.text();
    console.log('- Response body:', text.substring(0, 200));
  } catch (e) {
    console.log('HTTP request failed:', e.message);
  }
}

detailedDiagnosis();
