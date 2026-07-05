// Check admin user specifically
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

async function checkAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabase = createClient(supabaseUrl, serviceKey);

  console.log('🔍 Checking admin user details...');

  const { data: admins, error } = await supabase.from('Admin').select('*');

  if (error) {
    console.log('❌ Error:', error.message);
  } else {
    console.log('✅ Admin users found:', admins.length);
    admins.forEach((admin, index) => {
      console.log(`\nAdmin ${index + 1}:`);
      console.log('  ID:', admin.id);
      console.log('  Name:', admin.name);
      console.log('  Email:', admin.email);
      console.log('  Role:', admin.role);
      console.log('  Has Password:', !!admin.password_hash);
      console.log(
        '  Password Hash (first 20 chars):',
        admin.password_hash?.substring(0, 20) + '...'
      );
      console.log('  Created:', admin.created_at);
    });
  }
}

checkAdmin();
