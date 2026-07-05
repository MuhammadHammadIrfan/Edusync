// Test direct PostgreSQL connection (same as your production app)
const { config } = require('dotenv');
config({ path: '.env' });
config({ path: '.env.local' });

const { Client } = require('pg');

async function testDirectPostgreSQL() {
  console.log('🔍 Testing direct PostgreSQL connection...');

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL successfully!');

    // Test querying tables that exist
    console.log('\n🔍 Checking what tables exist...');
    const tablesResult = await client.query(`
      SELECT table_name, table_schema 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    console.log('📊 Found', tablesResult.rows.length, 'tables:');
    tablesResult.rows.forEach((row) => {
      console.log('  -', row.table_name);
    });

    // Test querying a specific table
    if (tablesResult.rows.length > 0) {
      const firstTable = tablesResult.rows[0].table_name;
      console.log(`\n🔍 Testing query on table: ${firstTable}`);

      try {
        const dataResult = await client.query(
          `SELECT * FROM "${firstTable}" LIMIT 1;`
        );
        console.log(
          '✅ Query successful! Sample data:',
          dataResult.rows[0] || 'No data'
        );
      } catch (queryError) {
        console.log('❌ Query failed:', queryError.message);
      }
    }
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
  } finally {
    await client.end();
  }
}

testDirectPostgreSQL();
