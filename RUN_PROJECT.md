# How to Run WalletZ Project

Complete step-by-step guide to run the project and access the frontend.

## Prerequisites Check

First, verify everything is ready:

```powershell
# Check Node.js
node --version    # Should show v18.x.x or higher

# Check npm
npm --version     # Should show 9.x.x or higher

# Check PostgreSQL
psql --version    # Should show PostgreSQL version
```

---

## Step 1: Backend Setup

### 1.1 Navigate to Project Directory

```powershell
cd C:\Users\jaimins\localprojects\walletZ
```

### 1.2 Install Backend Dependencies

```powershell
npm install
```

This will install all required packages. Wait for it to complete.

### 1.3 Create Environment File

**Option 1: If .env.example exists:**
```powershell
# Copy the example file
Copy-Item .env.example .env
```

**Option 2: If .env.example doesn't exist (create manually):**
```powershell
# Create .env file
New-Item -Path .env -ItemType File
```

**Option 3: Use the setup script:**
```powershell
# Run the setup script (if available)
.\CREATE_ENV.ps1
```

### 1.4 Configure Environment Variables

Open `.env` file in a text editor (Notepad, VS Code, etc.):

```powershell
notepad .env
```

**Required Configuration:**

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d

# Encryption
ENCRYPTION_KEY=your_32_character_encryption_key_here

# Administrator Bank Account (can use defaults)
ADMIN_BANK_ACCOUNT_NUMBER=admin_account_number
ADMIN_BANK_ROUTING_NUMBER=admin_routing_number
ADMIN_BANK_NAME=WalletZ_Administrator_Bank
```

**Generate Secrets (Optional but Recommended):**

Open a new PowerShell window and run:

```powershell
# Generate JWT Secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate Encryption Key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and paste into `.env` file.

**Important:**
- Replace `your_postgres_password_here` with your actual PostgreSQL password
- Replace the JWT_SECRET and ENCRYPTION_KEY with generated values

### 1.5 Create Database

```powershell
# Create the database
createdb -U postgres walletz
```

If you get a password prompt, enter your PostgreSQL password.

**Alternative (if createdb doesn't work):**
```powershell
psql -U postgres
# In psql prompt:
CREATE DATABASE walletz;
\q
```

### 1.6 Run Database Migrations

```powershell
# Apply the database schema
psql -U postgres -d walletz -f migrations\001_initial_schema.sql
```

Enter your PostgreSQL password when prompted.

**Verify tables were created:**
```powershell
psql -U postgres -d walletz -c "\dt"
```

You should see tables: `users`, `wallets`, `transactions`, `admin_ledger`, etc.

### 1.7 Start Backend Server

```powershell
# Make sure you're in project root
npm run dev
```

**Expected Output:**
```
WalletZ server running on port 3000
Environment: development
```

**Keep this terminal window open!** The backend server is now running.

---

## Step 2: Frontend Setup

### 2.1 Open New Terminal Window

**Important:** Keep the backend terminal running, open a **NEW** PowerShell window.

### 2.2 Navigate to Frontend Directory

```powershell
cd C:\Users\jaimins\localprojects\walletZ\frontend
```

### 2.3 Install Frontend Dependencies

```powershell
npm install
```

Wait for installation to complete.

### 2.4 Create Frontend Environment File (Optional)

```powershell
# Create .env file (optional, defaults to localhost:3000)
echo "VITE_API_URL=http://localhost:3000" > .env
```

### 2.5 Start Frontend Server

```powershell
npm run dev
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
```

**Keep this terminal window open too!**

---

## Step 3: Access the Application

### 3.1 Open Browser

Open your web browser and navigate to:

```
http://localhost:3001
```

You should see the **WalletZ login page**.

---

## Step 4: Register a New User

### 4.1 Click "Sign up" Link

On the login page, click the **"Sign up"** link at the bottom.

### 4.2 Fill Registration Form

Fill in the registration form:

- **Email**: Your email address (e.g., `test@example.com`)
- **First Name**: Your first name (optional)
- **Last Name**: Your last name (optional)
- **Phone Number**: Your phone (optional)
- **Country**: Select from dropdown (e.g., United States)
- **Region**: Select from dropdown (e.g., North America)
- **Password**: Must be at least 8 characters with uppercase, lowercase, and number
  - Example: `SecurePass123`
- **Confirm Password**: Enter the same password

### 4.3 Submit Registration

Click the **"Create Account"** button.

**What happens:**
- Account is created in the database
- Three wallets are automatically created (INR, GBP, USD)
- You're automatically logged in
- You're redirected to the Dashboard

---

## Step 5: Using the Application

### 5.1 Dashboard

After registration/login, you'll see:
- **Total Balance** across all currencies
- **Active Wallets** count
- **Individual Wallet Cards** showing balances for INR, GBP, USD
- **Quick Action Buttons**

### 5.2 Fund Your Wallet

1. Click **"Fund Wallet"** button or navigate to **"Fund Wallet"** in the menu
2. Select **Currency** (USD, GBP, or INR)
3. Enter **Amount** (e.g., 100.00)
4. Select **Payment Method**:
   - Credit Card
   - Debit Card
   - Bank Account
5. Enter **Payment Reference** (any text, e.g., `card_token_123`)
6. Click **"Fund Wallet"**

**Result:**
- Wallet balance is updated
- Transaction is recorded
- You'll see a success message
- Dashboard shows updated balance

### 5.3 View Transactions

1. Click **"Transactions"** in the navigation menu
2. You'll see all your transactions:
   - Transaction ID
   - Type (Credit/Debit)
   - Amount and Currency
   - Source (payment method)
   - Status (Completed/Pending/Failed)
   - Date and Time

### 5.4 Logout

Click the **"Logout"** button in the top-right corner.

---

## Step 6: Login (After Logout)

### 6.1 Go to Login Page

Navigate to: `http://localhost:3001/login`

Or click "Sign in" if you're on the registration page.

### 6.2 Enter Credentials

- **Email**: The email you used during registration
- **Password**: Your password

### 6.3 Click "Sign In"

You'll be logged in and redirected to the Dashboard.

---

## Troubleshooting

### Backend Issues

**Problem: Backend won't start**
```powershell
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill process if needed (replace PID)
taskkill /PID <PID> /F
```

**Problem: Database connection error**
- Verify PostgreSQL is running: `Get-Service postgresql*`
- Check `.env` file has correct database credentials
- Verify database exists: `psql -U postgres -l | findstr walletz`

**Problem: Migration errors**
- Make sure database exists: `createdb -U postgres walletz`
- Re-run migration: `psql -U postgres -d walletz -f migrations\001_initial_schema.sql`

### Frontend Issues

**Problem: Frontend can't connect to backend**
- Verify backend is running on port 3000
- Check browser console for errors (F12)
- Verify `VITE_API_URL` in `frontend/.env` is `http://localhost:3000`

**Problem: Port 3001 already in use**
```powershell
# Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

**Problem: Module not found errors**
```powershell
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

### Login/Registration Issues

**Problem: "User already exists"**
- Use a different email address
- Or login with existing credentials

**Problem: "Invalid email or password"**
- Check email spelling
- Verify password is correct
- Check backend terminal for error messages

**Problem: Registration fails**
- Check backend terminal for errors
- Verify database is running
- Check `.env` file configuration

---

## Quick Reference

### Terminal Commands Summary

**Backend (Terminal 1):**
```powershell
cd C:\Users\jaimins\localprojects\walletZ
npm run dev
```

**Frontend (Terminal 2):**
```powershell
cd C:\Users\jaimins\localprojects\walletZ\frontend
npm run dev
```

### URLs

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

### Default Test Credentials

After registration, you can use:
- **Email**: The email you registered with
- **Password**: The password you set

---

## Next Steps

Once everything is running:

1. ✅ Explore the Dashboard
2. ✅ Fund your wallet with different currencies
3. ✅ View transaction history
4. ✅ Test different payment methods
5. ✅ Check the database to see your data:
   ```powershell
   psql -U postgres -d walletz
   SELECT * FROM users;
   SELECT * FROM wallets;
   SELECT * FROM transactions;
   \q
   ```

---

## Stopping the Servers

To stop the servers:

1. **Backend**: In the backend terminal, press `Ctrl + C`
2. **Frontend**: In the frontend terminal, press `Ctrl + C`

Both servers will stop. Restart them using the same commands when needed.

---

## Need Help?

If you encounter issues:

1. Check both terminal windows for error messages
2. Verify all prerequisites are installed
3. Check database connection
4. Review error logs in `combined.log` and `error.log` files
5. See [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) for more help

Happy coding! 🚀

