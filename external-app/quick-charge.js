// Quick script to charge "Test Example1" INR 1000
// Edit USER_ID below with the actual user ID

import axios from 'axios';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from parent directory (main project) first, then local
dotenv.config({ path: resolve(process.cwd(), '../.env') });
dotenv.config({ path: resolve(process.cwd(), '.env') });

const API_URL = process.env.WALLETZ_API_URL || 'http://localhost:3000';

// ============================================
// EDIT THESE VALUES
// ============================================
const USER_ID = 'af204550-e6a4-48a0-a47f-818c0e073c46'; // Get from: node find-user.js "Test Example1"
const AMOUNT = 100;
const CURRENCY = 'USD';
const MERCHANT_BANK_ACCOUNT = 'MERCHANT_ACC_12345';
// ============================================

async function chargeUser() {
  if (USER_ID === 'PASTE_USER_ID_HERE') {
    console.error('\n❌ ERROR: Please set USER_ID in quick-charge.js');
    console.error('   Run: node find-user.js "Test Example1"');
    console.error('   Then copy the user ID and paste it in quick-charge.js');
    process.exit(1);
  }

  try {
    // Generate unique idempotency key
    const idempotencyKey = `charge-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // For development: Using a simple token
    // In production, you'd use proper OAuth2 token
    const token = process.env.OAUTH2_ACCESS_TOKEN || 'dev-token-placeholder';

    const payload = {
      userId: USER_ID,
      currency: CURRENCY,
      amount: AMOUNT,
      merchantBankAccount: MERCHANT_BANK_ACCOUNT,
      idempotencyKey: idempotencyKey,
    };

    console.log('=== Charging User ===');
    console.log(`User ID: ${USER_ID}`);
    console.log(`Amount: ${CURRENCY} ${AMOUNT}`);
    console.log(`Merchant: ${MERCHANT_BANK_ACCOUNT}`);
    console.log(`\nSending request to: ${API_URL}/api/external/charge\n`);

    const response = await axios.post(`${API_URL}/api/external/charge`, payload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Charge Successful!');
    console.log(`Transaction ID: ${response.data.transactionId}`);
    console.log(`Status: ${response.data.status}`);
    console.log(`New Balance: ${CURRENCY} ${response.data.newBalance}`);
    console.log(`Message: ${response.data.message}`);

  } catch (error) {
    if (error.response) {
      console.error('\n❌ Charge Failed!');
      console.error(`Status: ${error.response.status}`);
      console.error(`Error: ${error.response.data.error || JSON.stringify(error.response.data)}`);
      
      if (error.response.status === 401) {
        console.error('\n💡 Tip: You may need to set up authentication.');
        console.error('   See README.md for setup instructions.');
      }
    } else {
      console.error(`\n❌ Error: ${error.message}`);
      if (error.code === 'ECONNREFUSED') {
        console.error(`Cannot connect to ${API_URL}`);
        console.error('Make sure WalletZ backend is running!');
      }
    }
    process.exit(1);
  }
}

chargeUser();

