// Test authentication with the new Supabase setup
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const bcrypt = require('bcryptjs');

async function testAuth() {
  console.log('🔍 Testing authentication with Supabase...');

  try {
    // Import using require (CommonJS)
    const { prisma } = require('./src/lib/prisma.js');

    console.log('✅ Prisma interface loaded');

    // Test finding an admin user
    console.log('\n🔍 Testing admin login...');
    const adminUser = await prisma.admin.findUnique({
      where: { email: 'admin@edusync.com' },
    });

    if (adminUser) {
      console.log('✅ Admin user found:', {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        hasPassword: !!adminUser.password_hash,
      });

      // Test password verification (assuming a common test password)
      const testPasswords = ['admin123', 'password', '123456', 'admin'];

      for (const testPassword of testPasswords) {
        try {
          const isValid = await bcrypt.compare(
            testPassword,
            adminUser.password_hash
          );
          if (isValid) {
            console.log(`✅ Password "${testPassword}" is valid for admin`);
            break;
          } else {
            console.log(`❌ Password "${testPassword}" is invalid`);
          }
        } catch (e) {
          console.log(
            `❌ Error testing password "${testPassword}":`,
            e.message
          );
        }
      }
    } else {
      console.log('❌ Admin user not found with email: admin@edusync.com');

      // Try to find any admin user
      const allAdmins = await prisma.admin.findMany();
      console.log(
        '📊 All admin users:',
        allAdmins.map((a) => ({ id: a.id, email: a.email, name: a.name }))
      );
    }

    // Test finding a faculty user
    console.log('\n🔍 Testing faculty login...');
    const facultyUsers = await prisma.faculty.findMany();
    if (facultyUsers.length > 0) {
      const firstFaculty = facultyUsers[0];
      console.log('✅ Sample faculty user:', {
        id: firstFaculty.id,
        name: firstFaculty.name,
        email: firstFaculty.email,
        hasPassword: !!firstFaculty.password_hash,
      });
    } else {
      console.log('❌ No faculty users found');
    }

    // Test finding a student user
    console.log('\n🔍 Testing student login...');
    const studentUsers = await prisma.student.findMany();
    if (studentUsers.length > 0) {
      const firstStudent = studentUsers[0];
      console.log('✅ Sample student user:', {
        id: firstStudent.id,
        name: firstStudent.name,
        email: firstStudent.email,
        hasPassword: !!firstStudent.password_hash,
      });
    } else {
      console.log('❌ No student users found');
    }
  } catch (error) {
    console.error('❌ Auth test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

testAuth();
