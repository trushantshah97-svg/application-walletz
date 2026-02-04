# Admin Account Quick Start

## Step 1: Run Database Migration

Add admin role support to the database:

```powershell
psql -U postgres -d walletz -f migrations\002_add_admin_role.sql
```

## Step 2: Create Admin User

Use the script to create an admin account:

```powershell
node scripts/create-admin.js admin@walletz.com AdminPass123
```

This creates an admin user with:
- Email: `admin@walletz.com`
- Password: `AdminPass123`

## Step 3: Login as Admin

1. Go to: http://localhost:3001/login
2. Enter:
   - Email: `admin@walletz.com`
   - Password: `AdminPass123`
3. Click "Sign In"

## Step 4: Access Admin Dashboard

After login, you'll see an **"Admin"** link in the navigation menu.

Click it to view:
- All transactions across all users
- System statistics
- Volume by currency
- Regional breakdowns
- User statistics

## Alternative: Make Existing User Admin

If you already have a user account:

```powershell
node scripts/create-admin.js your-email@example.com YourPassword
```

This will update your existing user to admin.

## Troubleshooting

**Admin link not showing?**
- Make sure you ran the migration
- Verify user has `is_admin = true` in database
- Logout and login again

**Cannot access admin dashboard?**
- Check backend is running
- Verify JWT token is valid
- Check browser console for errors

See [docs/ADMIN_SETUP.md](./docs/ADMIN_SETUP.md) for detailed documentation.

