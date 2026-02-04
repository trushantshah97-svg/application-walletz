import axios from 'axios';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from parent directory (main project) first, then local
dotenv.config({ path: resolve(process.cwd(), '../.env') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const API_URL = process.env.WALLETZ_API_URL || 'http://localhost:3000';
const AUTH_METHOD = process.env.AUTH_METHOD || 'oauth2';

// Configuration - Edit these values
const USER_EMAIL = 'test@example.com'; // Change to "Test Example1" email or use user ID
const USER_ID = null; // If you know the user ID, set it here
const AMOUNT = 1000;
const CURRENCY = 'INR';
const MERCHANT_BANK_ACCOUNT = process.env.MERCHANT_BANK_ACCOUNT || 'MERCHANT_ACC_12345';

async function findUserByEmail(email) {
  // This is a helper function - in production you'd have an API endpoint for this
  // For now, you need to query the database or use the admin API
  console.log(`\n⚠️  To find user ID, run:`);
  console.log(`   psql -U postgres -d walletz -c "SELECT id, email, first_name, last_name FROM users WHERE email LIKE '%${email}%' OR first_name LIKE '%${email}%' OR last_name LIKE '%${email}%';"`);
  return null;
}

async function chargeUser(userId, amount, currency) {
  try {
    const headers = {};
    const idempotencyKey = `charge-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    // Set up authentication
    if (AUTH_METHOD === 'oauth2') {
      const token = process.env.OAUTH2_ACCESS_TOKEN;
      if (!token) {
        throw new Error('OAUTH2_ACCESS_TOKEN not set in .env file');
      }
      headers['Authorization'] = `Bearer ${token}`;
      console.log('✅ Using OAuth2 authentication');
    } else if (AUTH_METHOD === 'hmac') {
      const clientId = process.env.HMAC_CLIENT_ID;
      const timestamp = Date.now().toString();
      headers['X-Client-Id'] = clientId;
      headers['X-Timestamp'] = timestamp;
      headers['X-Signature'] = 'hmac_signature_placeholder';
      console.log('✅ Using HMAC authentication');
    } else {
      throw new Error('Invalid AUTH_METHOD. Use "oauth2" or "hmac"');
    }

    const payload = {
      userId: userId,
      currency: currency,
      amount: amount,
      merchantBankAccount: MERCHANT_BANK_ACCOUNT,
      idempotencyKey: idempotencyKey,
    };

    console.log(`\n📤 Charging User: ${userId}`);
    console.log(`   Amount: ${currency} ${amount}`);
    console.log(`   Merchant Account: ${MERCHANT_BANK_ACCOUNT}`);
    console.log(`   Idempotency Key: ${idempotencyKey}`);

    const response = await axios.post(`${API_URL}/api/external/charge`, payload, {
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
    });

    console.log(`\n✅ Charge Successful!`);
    console.log(`   Transaction ID: ${response.data.transactionId}`);
    console.log(`   Status: ${response.data.status}`);
    console.log(`   New Balance: ${currency} ${response.data.newBalance}`);
    console.log(`   Message: ${response.data.message}`);

    return response.data;
  } catch (error) {
    if (error.response) {
      console.error(`\n❌ Charge Failed!`);
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Error: ${error.response.data.error || JSON.stringify(error.response.data)}`);
    } else {
      console.error(`\n❌ Error: ${error.message}`);
      if (error.code === 'ECONNREFUSED') {
        console.error(`   Cannot connect to ${API_URL}`);
        console.error(`   Make sure the WalletZ backend is running!`);
      }
    }
    process.exit(1);
  }
}

async function main() {
  console.log('=== WalletZ External Payment - Charge User ===\n');
  console.log(`API URL: ${API_URL}`);
  console.log(`Auth Method: ${AUTH_METHOD}\n`);

  let userId = USER_ID;

  // If USER_ID not set, try to find by email
  if (!userId && USER_EMAIL) {
    console.log(`Looking for user: ${USER_EMAIL}`);
    const foundUser = await findUserByEmail(USER_EMAIL);
    if (foundUser) {
      userId = foundUser.id;
    } else {
      console.error('\n❌ User ID required!');
      console.error('   Please set USER_ID in charge-user.js or find it from database');
      process.exit(1);
    }
  }

  if (!userId) {
    console.error('\n❌ User ID is required!');
    console.error('   Set USER_ID in charge-user.js or provide it as argument');
    process.exit(1);
  }

  await chargeUser(userId, AMOUNT, CURRENCY);
}

main();

