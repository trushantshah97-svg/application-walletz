# External Application Setup Guide

## Overview

To charge WalletZ users from an external application, you need to:

1. Register your external application with WalletZ
2. Set up authentication (OAuth2 or HMAC)
3. Use the external payment API to charge users

## Quick Start: Charge "Test Example1" INR 1000

### Step 1: Find User ID

```bash
cd external-app
node find-user.js "Test Example1"
```

Copy the user ID from the output.

### Step 2: Set Up External Application

```bash
# From project root
node external-app/setup-external-app.js "Test App" "test_client_123"
```

This will create an external application and give you credentials.

### Step 3: Edit Quick Charge Script

Edit `external-app/quick-charge.js`:

```javascript
const USER_ID = 'paste-user-id-from-step-1';
const AMOUNT = 1000;
const CURRENCY = 'INR';
```

### Step 4: Configure Authentication

For development/testing, you may need to temporarily modify authentication. 

**Option A: Use Test Token (Development Only)**

Edit `src/middleware/auth.ts` temporarily to accept a test token:

```typescript
// In authenticateExternalApp function, add test token check:
if (token === 'dev-token-placeholder') {
  // Allow for development
  req.user = { userId: 'dev', email: '', type: 'external_app' };
  req.userId = 'dev';
  next();
  return;
}
```

**Option B: Set Up Proper OAuth2**

1. Create external app in database
2. Implement OAuth2 token generation
3. Use token in requests

### Step 5: Run Charge

```bash
cd external-app
node quick-charge.js
```

## Complete Setup

### 1. Install Dependencies

```bash
cd external-app
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
notepad .env
```

### 3. Register External Application

```bash
# From project root
node external-app/setup-external-app.js "My App Name" "client_id" "client_secret"
```

### 4. Find User

```bash
cd external-app
node find-user.js "Test Example1"
```

### 5. Charge User

Edit `charge-user.js` or `quick-charge.js` with user ID and run.

## API Endpoint

**POST** `/api/external/charge`

**Headers:**
```
Authorization: Bearer <oauth2_token>
Content-Type: application/json
```

**Body:**
```json
{
  "userId": "user-uuid",
  "currency": "INR",
  "amount": 1000,
  "merchantBankAccount": "MERCHANT_ACC_12345",
  "idempotencyKey": "unique-key-optional"
}
```

**Response:**
```json
{
  "transactionId": "TXN-...",
  "status": "completed",
  "newBalance": 0,
  "currency": "INR",
  "message": "Payment processed successfully"
}
```

## Troubleshooting

### Authentication Issues

If you get 401 errors, you need to set up proper authentication. For quick testing, you can temporarily modify the authentication middleware to accept test tokens (development only!).

### User Not Found

Use `find-user.js` to locate users by email or name.

### Insufficient Balance

Make sure the user has enough balance in their wallet. Fund the wallet first using the frontend.

## Files

- `external-app/quick-charge.js` - Quick script to charge a user
- `external-app/charge-user.js` - Configurable charge script
- `external-app/find-user.js` - Find user by email/name
- `external-app/setup-external-app.js` - Register external app

