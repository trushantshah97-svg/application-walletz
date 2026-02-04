// Script to find user by email or name
import { Pool } from 'pg';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from parent directory (main project) first, then local
dotenv.config({ path: resolve(process.cwd(), '../.env') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'walletz',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

// Validate password is set
if (!process.env.DB_PASSWORD) {
  console.error('\n❌ ERROR: DB_PASSWORD not set!');
  console.error('\nPlease set database credentials:');
  console.error('   Option 1: Run: node setup-db-config.js');
  console.error('   Option 2: Copy .env from project root to external-app/');
  console.error('   Option 3: Create external-app/.env with:');
  console.error('     DB_HOST=localhost');
  console.error('     DB_PORT=5432');
  console.error('     DB_NAME=walletz');
  console.error('     DB_USER=postgres');
  console.error('     DB_PASSWORD=your_postgres_password');
  process.exit(1);
}

async function findUser() {
  const searchTerm = process.argv[2];

  if (!searchTerm) {
    console.error('Usage: node find-user.js <email|name>');
    console.error('Example: node find-user.js "Test Example1"');
    console.error('Example: node find-user.js test@example.com');
    process.exit(1);
  }

  try {
    const query = `
      SELECT id, email, first_name, last_name, region, country_code, 
             is_active, created_at
      FROM users
      WHERE email ILIKE $1 
         OR first_name ILIKE $1 
         OR last_name ILIKE $1
         OR CONCAT(first_name, ' ', last_name) ILIKE $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [`%${searchTerm}%`]);

    if (result.rows.length === 0) {
      console.log(`\n❌ No users found matching: "${searchTerm}"`);
      console.log('\nAll users:');
      const allUsers = await pool.query('SELECT id, email, first_name, last_name FROM users LIMIT 20');
      allUsers.rows.forEach(u => {
        console.log(`  - ${u.email} (${u.first_name || ''} ${u.last_name || ''}) - ID: ${u.id}`);
      });
    } else {
      console.log(`\n✅ Found ${result.rows.length} user(s):\n`);
      result.rows.forEach((user, index) => {
        console.log(`${index + 1}. User Details:`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Name: ${user.first_name || ''} ${user.last_name || ''}`);
        console.log(`   Region: ${user.region}`);
        console.log(`   Country: ${user.country_code}`);
        console.log(`   Active: ${user.is_active}`);
        console.log(`   Created: ${user.created_at}`);
        console.log('');
      });
    }
  } catch (error) {
    console.error('Error finding user:', error.message);
    if (error.message.includes('password')) {
      console.error('\n💡 Tip: Make sure DB_PASSWORD is set in .env file');
      console.error('   Run: node setup-db-config.js');
    }
    process.exit(1);
  } finally {
    await pool.end();
  }
}

findUser();
