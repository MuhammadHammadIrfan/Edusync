// Test faculty relationships with Supabase
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { db } = require('./src/lib/hybrid-db.js');

async function testFacultyRelationships() {
  try {
    console.log('🔍 Testing faculty relationships...');

    // Test the faculty findUnique with includes (like the profile API does)
    const faculty = await db.faculty.findUnique({
      where: { id: 1 },
      include: {
        department: {
          select: {
            name: true,
            code: true,
          },
        },
        courses: {
          include: {
            course: {
              select: {
                name: true,
                course_code: true,
                credit_hours: true,
                departmentId: true,
              },
            },
          },
        },
        sections: {
          select: {
            id: true,
            name: true,
            class: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (faculty) {
      console.log('✅ Faculty found:', faculty.name, faculty.email);
      console.log('📊 Department:', faculty.department?.name || 'Not loaded');
      console.log('📚 Courses:', faculty.courses?.length || 0);
      console.log('🏫 Sections:', faculty.sections?.length || 0);

      if (faculty.courses && faculty.courses.length > 0) {
        console.log('📋 First course:', faculty.courses[0]);
      }

      if (faculty.sections && faculty.sections.length > 0) {
        console.log('📋 First section:', faculty.sections[0]);
      }
    } else {
      console.log('❌ Faculty not found');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

testFacultyRelationships();
