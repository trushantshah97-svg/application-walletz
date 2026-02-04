# WalletZ External Payment Application

Standalone application to charge WalletZ users via the external payment API.

## Setup

### 1. Install Dependencies

```bash
cd external-app
npm install
```

### 2. Configure Environment

```bash
# Copy example file
cp .env.example .env

# Edit .env file
notepad .env
```

**Required .env variables:**
```env
WALLETZ_API_URL=http://localhost:3000
AUTH_METHOD=oauth2
OAUTH2_CLIENT_ID=your_client_id
OAUTH2_CLIENT_SECRET=your_client_secret
OAUTH2_ACCESS_TOKEN=your_access_token
MERCHANT_BANK_ACCOUNT=MERCHANT_ACC_12345
```

### 3. Create External Application in Database

First, you need to register this external app with WalletZ:

```bash
# From project root
node external-app/setup-external-app.js "My External App" "my_client_id" "my_secret"
```

This will create an external application and give you credentials to use.

### 4. Find User ID

Find the user ID for "Test Example1":

```bash
node find-user.js "Test Example1"
```

Or query database directly:
```bash
psql -U postgres -d walletz -c "SELECT id, email, first_name, last_name FROM users WHERE first_name LIKE '%Test%' OR last_name LIKE '%Example%';"
```

## Usage

### Method 1: Interactive Script

```bash
npm start
# or
node index.js
```

Follow the prompts to:
1. Enter user ID
2. Enter amount (default: 1000)
3. Enter currency (default: INR)
4. Confirm charge

### Method 2: Direct Script (Edit and Run)

1. **Edit `charge-user.js`:**
   ```javascript
   const USER_ID = 'user-uuid-here'; // Set the user ID
   const AMOUNT = 1000;
   const CURRENCY = 'INR';
   ```

2. **Run:**
   ```bash
   npm run charge
   # or
   node charge-user.js
   ```

## Example: Charge "Test Example1" INR 1000

### Step 1: Find User ID

```bash
node find-user.js "Test Example1"
```

Copy the user ID from the output.

### Step 2: Edit charge-user.js

```javascript
const USER_ID = 'paste-user-id-here';
const AMOUNT = 1000;
const CURRENCY = 'INR';
```

### Step 3: Run Charge

```bash
node charge-user.js
```

## Authentication

The external payment API requires authentication. Currently, you need to:

1. **Set up external application** using `setup-external-app.js`
2. **Get OAuth2 token** (for now, you can use a test token or implement OAuth2 flow)
3. **Set OAUTH2_ACCESS_TOKEN** in `.env`

**Note:** For development/testing, you may need to modify the authentication middleware to accept test tokens.

## Troubleshooting

### "Cannot connect to API"
- Make sure WalletZ backend is running on port 3000
- Check `WALLETZ_API_URL` in `.env`

### "Authentication failed"
- Verify external application is registered in database
- Check OAuth2 token is valid
- Ensure credentials in `.env` are correct

### "User not found"
- Use `find-user.js` to locate user ID
- Verify user exists in database

### "Insufficient balance"
- User doesn't have enough balance in their wallet
- Fund the user's wallet first

## Files

- `index.js` - Interactive script to charge users
- `charge-user.js` - Direct script (edit and run)
- `find-user.js` - Find user by email/name
- `setup-external-app.js` - Register external app with WalletZ
- `.env.example` - Environment variables template

## Next Steps

1. Set up external application credentials
2. Find user ID for "Test Example1"
3. Edit `charge-user.js` with user ID
4. Run the charge script

