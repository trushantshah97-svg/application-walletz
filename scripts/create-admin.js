// Script to create an admin user
// Usage: node scripts/create-admin.js <email> <password> [firstName] [lastName]

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'walletz',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function createAdmin() {
  const email = process.argv[2];
  const password = process.argv[3];
  const firstName = process.argv[4] || 'Admin';
  const lastName = process.argv[5] || 'User';

  if (!email || !password) {
    console.error('Usage: node scripts/create-admin.js <email> <password> [firstName] [lastName]');
    process.exit(1);
  }

  try {
    // Check if user already exists
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      // Update to admin
      const passwordHash = await bcrypt.hash(password, 12);
      await pool.query(
        'UPDATE users SET password_hash = $1, role = $2, is_admin = $3 WHERE email = $4',
        [passwordHash, 'admin', true, email]
      );
      console.log(`✅ User ${email} updated to admin`);
    } else {
      // Create new admin user
      const passwordHash = await bcrypt.hash(password, 12);
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, country_code, region, role, is_admin)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, email`,
        [email, passwordHash, firstName, lastName, 'US', 'Global', 'admin', true]
      );
      console.log(`✅ Admin user created: ${email} (ID: ${result.rows[0].id})`);
    }
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createAdmin();

