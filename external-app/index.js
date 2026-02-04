import axios from 'axios';
import dotenv from 'dotenv';
import { resolve } from 'path';
import readline from 'readline';

// Load .env from parent directory (main project) first, then local
dotenv.config({ path: resolve(process.cwd(), '../.env') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const API_URL = process.env.WALLETZ_API_URL || 'http://localhost:3000';
const AUTH_METHOD = process.env.AUTH_METHOD || 'oauth2';

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function findUserByEmail(email) {
  try {
    // Note: This endpoint doesn't exist yet, so we'll need to create it or use admin endpoint
    // For now, we'll use a workaround - you'll need to provide the user ID
    console.log(`\n⚠️  Note: You'll need the user ID for "Test Example1"`);
    console.log(`   You can find it by querying the database:`);
    console.log(`   psql -U postgres -d walletz -c "SELECT id, email FROM users WHERE email LIKE '%test%' OR email LIKE '%example%';"`);
    return null;
  } catch (error) {
    console.error('Error finding user:', error.message);
    return null;
  }
}

async function chargeUser(userId, amount, currency = 'INR') {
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
    } else if (AUTH_METHOD === 'hmac') {
      const clientId = process.env.HMAC_CLIENT_ID;
      const timestamp = Date.now().toString();
      // In production, you would generate HMAC signature here
      headers['X-Client-Id'] = clientId;
      headers['X-Timestamp'] = timestamp;
      headers['X-Signature'] = 'hmac_signature_placeholder'; // Generate actual HMAC
    }

    const payload = {
      userId: userId,
      currency: currency,
      amount: amount,
      merchantBankAccount: process.env.MERCHANT_BANK_ACCOUNT || 'MERCHANT_ACC_12345',
      idempotencyKey: idempotencyKey,
    };

    console.log(`\n📤 Charging user ${userId}...`);
    console.log(`   Amount: ${currency} ${amount}`);
    console.log(`   Merchant Account: ${payload.merchantBankAccount}`);

    const response = await axios.post(`${API_URL}/api/external/charge`, payload, {
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
    });

    console.log(`\n✅ Charge successful!`);
    console.log(`   Transaction ID: ${response.data.transactionId}`);
    console.log(`   Status: ${response.data.status}`);
    console.log(`   New Balance: ${currency} ${response.data.newBalance}`);
    console.log(`   Message: ${response.data.message}`);

    return response.data;
  } catch (error) {
    if (error.response) {
      console.error(`\n❌ Charge failed!`);
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Error: ${error.response.data.error || error.response.data.message}`);
      if (error.response.data.status) {
        console.error(`   Status: ${error.response.data.status}`);
      }
    } else {
      console.error(`\n❌ Error: ${error.message}`);
    }
    throw error;
  }
}

async function main() {
  console.log('=== WalletZ External Payment Application ===\n');
  console.log(`API URL: ${API_URL}`);
  console.log(`Auth Method: ${AUTH_METHOD}\n`);

  // Get user ID
  const userId = await question('Enter User ID (or email to search): ');
  
  let finalUserId = userId;

  // If email provided, try to find user
  if (userId.includes('@')) {
    console.log('\n⚠️  Email lookup not available. Please provide User ID.');
    console.log('   Query database: SELECT id, email FROM users;');
    const manualUserId = await question('Enter User ID manually: ');
    finalUserId = manualUserId;
  }

  // Get amount
  const amountInput = await question('Enter amount to charge (default: 1000): ');
  const amount = parseFloat(amountInput) || 1000;

  // Get currency
  const currency = await question('Enter currency (INR/GBP/USD, default: INR): ') || 'INR';

  // Confirm
  console.log(`\n📋 Charge Details:`);
  console.log(`   User ID: ${finalUserId}`);
  console.log(`   Amount: ${currency} ${amount}`);
  console.log(`   Merchant Account: ${process.env.MERCHANT_BANK_ACCOUNT || 'MERCHANT_ACC_12345'}`);
  
  const confirm = await question('\nProceed with charge? (y/N): ');
  if (confirm.toLowerCase() !== 'y') {
    console.log('Cancelled.');
    rl.close();
    return;
  }

  try {
    await chargeUser(finalUserId, amount, currency);
  } catch (error) {
    console.error('Failed to charge user');
    process.exit(1);
  }

  rl.close();
}

main();

