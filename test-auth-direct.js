// Simple auth test using Supabase directly
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

async function testAuthDirect() {
  console.log('🔍 Testing authentication directly with Supabase...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const supabase = createClient(supabaseUrl, serviceKey);

  try {
    // Test 1: Find admin users
    console.log('\n🔍 Looking for admin users...');
    const { data: admins, error: adminError } = await supabase
      .from('Admin')
      .select('id, name, email, password_hash')
      .limit(5);

    if (adminError) {
      console.log('❌ Admin query failed:', adminError.message);
    } else {
      console.log(`✅ Found ${admins.length} admin(s):`);
      admins.forEach((admin) => {
        console.log(`  - ${admin.name} (${admin.email}) - ID: ${admin.id}`);
      });

      // Test login with first admin
      if (admins.length > 0) {
        const firstAdmin = admins[0];
        console.log(`\n🔍 Testing login for: ${firstAdmin.email}`);

        // Common test passwords
        const testPasswords = [
          'admin123',
          'password',
          '123456',
          'admin',
          'test',
        ];
        let foundPassword = false;

        for (const testPassword of testPasswords) {
          try {
            const isValid = await bcrypt.compare(
              testPassword,
              firstAdmin.password_hash
            );
            if (isValid) {
              console.log(`✅ Correct password found: "${testPassword}"`);
              foundPassword = true;
              break;
            }
          } catch (e) {
            console.log(
              `❌ Error testing password "${testPassword}":`,
              e.message
            );
          }
        }

        if (!foundPassword) {
          console.log('❌ None of the test passwords worked');
          console.log(
            '💡 You may need to check what the actual password is in your database'
          );
          console.log('💡 Or create a new admin user with a known password');
        }
      }
    }

    // Test 2: Check faculty users
    console.log('\n🔍 Checking faculty users...');
    const { data: faculty, error: facultyError } = await supabase
      .from('Faculty')
      .select('id, name, email')
      .limit(3);

    if (!facultyError && faculty.length > 0) {
      console.log(
        `✅ Found ${faculty.length} faculty members (showing first 3):`
      );
      faculty.forEach((f) => console.log(`  - ${f.name} (${f.email})`));
    } else {
      console.log('❌ Faculty query failed or no faculty found');
    }

    // Test 3: Check student users
    console.log('\n🔍 Checking student users...');
    const { data: students, error: studentError } = await supabase
      .from('Student')
      .select('id, name, email')
      .limit(3);

    if (!studentError && students.length > 0) {
      console.log(`✅ Found ${students.length} students (showing first 3):`);
      students.forEach((s) => console.log(`  - ${s.name} (${s.email})`));
    } else {
      console.log('❌ Student query failed or no students found');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAuthDirect();
