# Quick Start: Charge "Test Example1" INR 1000

## Step-by-Step Guide

### Step 1: Install Dependencies

```powershell
cd external-app
npm install
```

### Step 2: Find User ID for "Test Example1"

```powershell
# From external-app directory
node find-user.js "Test Example1"
```

**Or query database directly:**
```powershell
psql -U postgres -d walletz -c "SELECT id, email, first_name, last_name FROM users WHERE first_name LIKE '%Test%' OR last_name LIKE '%Example%' OR email LIKE '%test%';"
```

Copy the **User ID** (UUID) from the output.

### Step 3: Edit Quick Charge Script

Open `quick-charge.js` and edit:

```javascript
const USER_ID = 'paste-user-id-here'; // Replace with actual user ID
const AMOUNT = 1000;
const CURRENCY = 'INR';
```

### Step 4: Run the Charge

```powershell
node quick-charge.js
```

**That's it!** The script will charge INR 1000 from the user's wallet.

## Expected Output

```
=== Charging User ===
User ID: <user-id>
Amount: INR 1000
Merchant: MERCHANT_ACC_12345

Sending request to: http://localhost:3000/api/external/charge

✅ Charge Successful!
Transaction ID: TXN-...
Status: completed
New Balance: INR <new-balance>
Message: Payment processed successfully
```

## Troubleshooting

### "Cannot connect to API"
- Make sure WalletZ backend is running: `npm run dev` (in project root)

### "User not found" or "Insufficient balance"
- Verify user exists and has balance
- Check user ID is correct
- Fund user's wallet first if needed

### Authentication errors
- In development mode, the script uses a test token
- Make sure backend `NODE_ENV=development` in `.env`

## Alternative: Interactive Mode

For a more interactive experience:

```powershell
node index.js
```

Follow the prompts to enter user ID, amount, and currency.

## Files

- `quick-charge.js` - **Use this** - Simple script, just edit USER_ID
- `charge-user.js` - Configurable script with more options
- `find-user.js` - Find user by email or name
- `index.js` - Interactive script with prompts

