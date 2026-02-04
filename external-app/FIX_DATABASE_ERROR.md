# Fix Database Connection Error

## The Problem

```
Error: SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string
```

This means the database password is not being read from environment variables.

## Quick Fix

### Option 1: Copy Database Config (Easiest)

```powershell
# Run the setup script
node setup-db-config.js
```

This will copy database configuration from the main project's `.env` file.

### Option 2: Create .env Manually

1. **Create `.env` file in `external-app/` directory:**
   ```powershell
   cd external-app
   notepad .env
   ```

2. **Add database configuration:**
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=walletz
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password_here
   ```

   **Important:** Replace `your_postgres_password_here` with your actual PostgreSQL password (same as in main project `.env`).

3. **Save the file**

### Option 3: Copy from Main Project

```powershell
# Copy .env from main project
Copy-Item ..\.env .env

# Or manually copy just the database section
```

## Verify Fix

After setting up `.env`, test:

```powershell
node find-user.js "Test Example1"
```

Should work without errors now!

## Complete .env Template

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# WalletZ API
WALLETZ_API_URL=http://localhost:3000
AUTH_METHOD=oauth2
OAUTH2_ACCESS_TOKEN=dev-token-placeholder
MERCHANT_BANK_ACCOUNT=MERCHANT_ACC_12345
```

## Next Steps

Once database connection works:

1. Find user: `node find-user.js "Test Example1"`
2. Edit `quick-charge.js` with user ID
3. Run charge: `node quick-charge.js`

