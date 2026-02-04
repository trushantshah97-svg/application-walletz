# Admin Account Setup Guide

## Overview

The WalletZ application includes admin functionality to view all transactions across all users, view statistics, and manage the system.

## Setting Up Admin Account

### Method 1: Using Script (Recommended)

1. **Run the admin creation script:**
   ```powershell
   node scripts/create-admin.js admin@walletz.com AdminPass123
   ```

   Or with first and last name:
   ```powershell
   node scripts/create-admin.js admin@walletz.com AdminPass123 "Admin" "User"
   ```

2. **Login with admin credentials:**
   - Email: `admin@walletz.com`
   - Password: `AdminPass123`

### Method 2: Using Database (Manual)

1. **Connect to database:**
   ```powershell
   psql -U postgres -d walletz
   ```

2. **Create admin user:**
   ```sql
   -- First, hash a password (use bcrypt with 12 rounds)
   -- Or update existing user to admin
   UPDATE users 
   SET role = 'admin', is_admin = true 
   WHERE email = 'your-email@example.com';
   ```

3. **Or create new admin user:**
   ```sql
   -- You'll need to hash the password first using bcrypt
   -- Use the script method above for easier setup
   ```

### Method 3: Update Existing User to Admin

If you already have a user account and want to make it admin:

1. **Using Script:**
   ```powershell
   node scripts/create-admin.js your-email@example.com YourPassword
   ```
   This will update the existing user to admin.

2. **Using Database:**
   ```sql
   psql -U postgres -d walletz
   UPDATE users 
   SET role = 'admin', is_admin = true 
   WHERE email = 'your-email@example.com';
   ```

## Running Database Migration

Before using admin features, run the migration to add admin role support:

```powershell
psql -U postgres -d walletz -f migrations\002_add_admin_role.sql
```

## Accessing Admin Dashboard

1. **Login as admin:**
   - Go to: http://localhost:3001/login
   - Enter admin email and password
   - Click "Sign In"

2. **Access Admin Dashboard:**
   - After login, you'll see an "Admin" link in the navigation menu
   - Click "Admin" to view the admin dashboard
   - Or go directly to: http://localhost:3001/admin

## Admin Features

### Dashboard Overview
- **Total Users**: Count of all active users
- **Total Transactions**: Count of all transactions
- **Completed Transactions**: Count of completed transactions
- **Regions**: Number of regions with transactions

### Volume by Currency
- View total credits and debits per currency (INR, GBP, USD)
- Transaction counts per currency

### All Transactions View
- View all transactions across all users
- Filter by region
- See transaction details:
  - Transaction ID
  - User ID
  - Region
  - Type (Credit/Debit)
  - Amount and Currency
  - Status
  - Date

### Statistics
- User statistics
- Transaction statistics by status
- Volume breakdown by currency
- Regional statistics

## Admin API Endpoints

Admin endpoints require admin authentication:

- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/transactions` - Get all transactions (with filters)
- `GET /api/admin/transactions/region/:region` - Get transactions by region
- `GET /api/admin/users` - Get all users

All admin endpoints require:
- Valid JWT token in Authorization header
- User must have `is_admin = true` or `role = 'admin'`

## Security Notes

1. **Admin accounts have full access** to view all transactions and user data
2. **Keep admin credentials secure**
3. **Use strong passwords** for admin accounts
4. **Limit admin account creation** in production

## Troubleshooting

### Admin link not showing
- Verify user has `is_admin = true` or `role = 'admin'` in database
- Check user object in frontend includes `isAdmin: true`
- Refresh page after login

### Cannot access admin endpoints
- Verify JWT token is valid
- Check user has admin role in database
- Check backend logs for authentication errors

### Migration errors
- Make sure database exists
- Verify PostgreSQL connection
- Check migration file path is correct

## Example: Complete Admin Setup

```powershell
# 1. Run migration
psql -U postgres -d walletz -f migrations\002_add_admin_role.sql

# 2. Create admin user
node scripts/create-admin.js admin@walletz.com SecureAdminPass123

# 3. Start backend (if not running)
npm run dev

# 4. Start frontend (if not running)
cd frontend
npm run dev

# 5. Login at http://localhost:3001/login
#    Email: admin@walletz.com
#    Password: SecureAdminPass123

# 6. Click "Admin" in navigation menu
```

## Next Steps

- View all transactions across the system
- Monitor transaction volumes by currency
- Analyze regional transaction patterns
- View user statistics

