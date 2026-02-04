// Script to create an external application in the database
// This allows the external app to authenticate with WalletZ API

import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { resolve } from 'path';
import crypto from 'crypto';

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

async function createExternalApp() {
  const appName = process.argv[2] || 'Test External App';
  const clientId = process.argv[3] || `client_${Date.now()}`;
  const clientSecret = process.argv[4] || crypto.randomBytes(32).toString('hex');
  const hmacSecret = process.argv[5] || crypto.randomBytes(32).toString('hex');

  try {
    // Hash secrets
    const clientSecretHash = await bcrypt.hash(clientSecret, 12);
    const hmacSecretHash = await bcrypt.hash(hmacSecret, 12);

    // Check if app already exists
    const existing = await pool.query('SELECT id FROM external_applications WHERE client_id = $1', [clientId]);
    
    if (existing.rows.length > 0) {
      // Update existing
      await pool.query(
        `UPDATE external_applications 
         SET client_secret_hash = $1, hmac_secret_hash = $2, is_active = true 
         WHERE client_id = $3`,
        [clientSecretHash, hmacSecretHash, clientId]
      );
      console.log(`✅ External application updated: ${clientId}`);
    } else {
      // Create new
      const result = await pool.query(
        `INSERT INTO external_applications (name, client_id, client_secret_hash, hmac_secret_hash, is_active)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, client_id`,
        [appName, clientId, clientSecretHash, hmacSecretHash, true]
      );
      console.log(`✅ External application created: ${clientId}`);
    }

    console.log('\n📋 External Application Credentials:');
    console.log('=====================================');
    console.log(`App Name: ${appName}`);
    console.log(`Client ID: ${clientId}`);
    console.log(`Client Secret: ${clientSecret}`);
    console.log(`HMAC Secret: ${hmacSecret}`);
    console.log('\n⚠️  Save these credentials securely!');
    console.log('\nAdd to external-app/.env:');
    console.log(`OAUTH2_CLIENT_ID=${clientId}`);
    console.log(`OAUTH2_CLIENT_SECRET=${clientSecret}`);
    console.log(`HMAC_CLIENT_ID=${clientId}`);
    console.log(`HMAC_SECRET=${hmacSecret}`);

  } catch (error) {
    console.error('Error creating external application:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createExternalApp();

