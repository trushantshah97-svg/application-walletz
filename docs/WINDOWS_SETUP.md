# WalletZ Windows Setup Guide

Step-by-step guide for setting up WalletZ on Windows.

## PostgreSQL Installation on Windows

### Option 1: Install PostgreSQL (Recommended)

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download PostgreSQL 14 or 15 (64-bit)

2. **Run Installer:**
   - Run the downloaded `.exe` file
   - Follow the installation wizard:
     - **Installation Directory**: Default is fine (`C:\Program Files\PostgreSQL\14`)
     - **Data Directory**: Default is fine
     - **Password**: **Remember this password!** You'll need it for `DB_PASSWORD` in `.env`
     - **Port**: Default `5432` is fine
     - **Locale**: Default is fine

3. **Complete Installation:**
   - Wait for installation to complete
   - **Important**: Uncheck "Launch Stack Builder" (not needed)
   - Click "Finish"

4. **Verify Installation:**
   ```powershell
   # Close and reopen PowerShell, then:
   psql --version
   ```

### Option 2: Add PostgreSQL to PATH (If Already Installed)

If PostgreSQL is installed but `psql` command doesn't work:

1. **Find PostgreSQL Installation:**
   - Usually at: `C:\Program Files\PostgreSQL\14\bin`
   - Or: `C:\Program Files\PostgreSQL\15\bin`

2. **Add to PATH:**
   
   **Method A: Using PowerShell (Current Session Only)**
   ```powershell
   $env:Path += ";C:\Program Files\PostgreSQL\14\bin"
   psql --version
   ```

   **Method B: Permanent (System-wide)**
   ```powershell
   # Run PowerShell as Administrator
   [Environment]::SetEnvironmentVariable(
       "Path",
       $env:Path + ";C:\Program Files\PostgreSQL\14\bin",
       [EnvironmentVariableTarget]::Machine
   )
   ```
   
   Then **restart PowerShell** and verify:
   ```powershell
   psql --version
   ```

   **Method C: Using GUI**
   1. Press `Win + R`, type `sysdm.cpl`, press Enter
   2. Go to "Advanced" tab
   3. Click "Environment Variables"
   4. Under "System variables", find "Path"
   5. Click "Edit"
   6. Click "New"
   7. Add: `C:\Program Files\PostgreSQL\14\bin`
   8. Click "OK" on all dialogs
   9. **Restart PowerShell**

### Verify PostgreSQL Service is Running

```powershell
# Check if PostgreSQL service is running
Get-Service postgresql*

# If not running, start it:
Start-Service postgresql-x64-14
# (Replace '14' with your version number)
```

Or using Services GUI:
1. Press `Win + R`, type `services.msc`, press Enter
2. Find "postgresql-x64-14" (or similar)
3. Right-click → Start (if stopped)
4. Right-click → Properties → Set "Startup type" to "Automatic"

---

## Node.js Installation on Windows

### Check if Node.js is Installed

```powershell
node --version
npm --version
```

### Install Node.js (If Not Installed)

1. **Download:**
   - Visit: https://nodejs.org/
   - Download LTS version (recommended)
   - Choose Windows Installer (.msi)

2. **Install:**
   - Run the downloaded `.msi` file
   - Follow installation wizard
   - Accept defaults (includes npm)

3. **Verify:**
   ```powershell
   # Close and reopen PowerShell, then:
   node --version  # Should show v18.x.x or higher
   npm --version   # Should show 9.x.x or higher
   ```

---

## Complete Setup Steps

### Step 1: Verify Prerequisites

```powershell
# Check Node.js
node --version

# Check npm
npm --version

# Check PostgreSQL (after installation)
psql --version

# Check PostgreSQL service
Get-Service postgresql*
```

### Step 2: Setup Backend

```powershell
# Navigate to project
cd C:\Users\jaimins\localprojects\walletZ

# Install dependencies
npm install

# Create .env file
Copy-Item .env.example .env

# Edit .env file (use Notepad or VS Code)
notepad .env
```

**Required .env settings:**
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here
JWT_SECRET=your_random_secret_here
ENCRYPTION_KEY=your_32_character_key_here
```

### Step 3: Create Database

```powershell
# Create database
createdb -U postgres walletz

# If that doesn't work, use psql:
psql -U postgres
# Then in psql prompt:
CREATE DATABASE walletz;
\q
```

### Step 4: Run Migrations

```powershell
# Apply database schema
psql -U postgres -d walletz -f migrations\001_initial_schema.sql
```

**If you get password prompt:**
- Enter the password you set during PostgreSQL installation

### Step 5: Verify Database

```powershell
# Connect to database
psql -U postgres -d walletz

# List tables (in psql prompt)
\dt

# Should show: users, wallets, transactions, etc.
# Exit
\q
```

### Step 6: Start Backend

```powershell
# In project root
npm run dev
```

Should see:
```
WalletZ server running on port 3000
```

### Step 7: Setup Frontend

```powershell
# Open new PowerShell window
cd C:\Users\jaimins\localprojects\walletZ\frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

---

## Troubleshooting

### Issue: `psql: command not found`

**Solution 1: Add to PATH (Temporary)**
```powershell
$env:Path += ";C:\Program Files\PostgreSQL\14\bin"
psql --version
```

**Solution 2: Use Full Path**
```powershell
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" --version
```

**Solution 3: Reinstall PostgreSQL**
- Make sure to check "Add to PATH" during installation

### Issue: `password authentication failed`

**Solution:**
1. Check `DB_PASSWORD` in `.env` matches PostgreSQL password
2. Reset PostgreSQL password if needed:
   ```powershell
   psql -U postgres
   # In psql:
   ALTER USER postgres PASSWORD 'new_password';
   \q
   ```
3. Update `.env` with new password

### Issue: `FATAL: database "walletz" does not exist`

**Solution:**
```powershell
createdb -U postgres walletz
# Or:
psql -U postgres -c "CREATE DATABASE walletz;"
```

### Issue: PostgreSQL service not running

**Solution:**
```powershell
# Check service name
Get-Service postgresql*

# Start service (replace version number)
Start-Service postgresql-x64-14

# Or use Services GUI:
# Win + R → services.msc → Find PostgreSQL → Start
```

### Issue: Port 3000 already in use

**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change PORT in .env file
```

### Issue: Cannot connect to database

**Checklist:**
- [ ] PostgreSQL service is running
- [ ] Database `walletz` exists
- [ ] `DB_USER` and `DB_PASSWORD` correct in `.env`
- [ ] Port 5432 is not blocked by firewall
- [ ] PostgreSQL is listening on localhost

**Test connection:**
```powershell
psql -U postgres -d walletz -c "SELECT version();"
```

---

## Quick Verification Script

Save this as `verify-setup.ps1`:

```powershell
Write-Host "=== WalletZ Setup Verification ===" -ForegroundColor Cyan

# Check Node.js
Write-Host "`nChecking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Install from nodejs.org" -ForegroundColor Red
}

# Check npm
Write-Host "`nChecking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found" -ForegroundColor Red
}

# Check PostgreSQL
Write-Host "`nChecking PostgreSQL..." -ForegroundColor Yellow
try {
    $pgVersion = psql --version
    Write-Host "✅ PostgreSQL: $pgVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ PostgreSQL not found or not in PATH" -ForegroundColor Red
    Write-Host "   Install from postgresql.org or add to PATH" -ForegroundColor Yellow
}

# Check PostgreSQL service
Write-Host "`nChecking PostgreSQL service..." -ForegroundColor Yellow
$pgService = Get-Service postgresql* -ErrorAction SilentlyContinue
if ($pgService) {
    $running = $pgService | Where-Object { $_.Status -eq 'Running' }
    if ($running) {
        Write-Host "✅ PostgreSQL service is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  PostgreSQL service is not running" -ForegroundColor Yellow
        Write-Host "   Start it with: Start-Service postgresql-x64-14" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  PostgreSQL service not found" -ForegroundColor Yellow
}

# Check database
Write-Host "`nChecking database..." -ForegroundColor Yellow
try {
    $dbCheck = psql -U postgres -lqt 2>&1
    if ($dbCheck -match "walletz") {
        Write-Host "✅ Database 'walletz' exists" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Database 'walletz' not found" -ForegroundColor Yellow
        Write-Host "   Create it with: createdb -U postgres walletz" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Cannot check database (PostgreSQL not accessible)" -ForegroundColor Yellow
}

Write-Host "`n=== Verification Complete ===" -ForegroundColor Cyan
```

Run it:
```powershell
.\verify-setup.ps1
```

---

## Alternative: Using Chocolatey (Package Manager)

If you have Chocolatey installed:

```powershell
# Install Node.js
choco install nodejs-lts

# Install PostgreSQL
choco install postgresql

# Restart PowerShell after installation
```

---

## Next Steps

Once PostgreSQL is installed and working:

1. ✅ Follow [PREREQUISITES.md](./PREREQUISITES.md) for complete setup
2. ✅ Use [SETUP_CHECKLIST.md](../SETUP_CHECKLIST.md) to track progress
3. ✅ Follow [QUICK_START.md](./QUICK_START.md) for usage

---

## Need Help?

If you're still having issues:

1. **Check PostgreSQL installation:**
   - Look in `C:\Program Files\PostgreSQL\` for installed version
   - Check Services (`services.msc`) for PostgreSQL service

2. **Try full path:**
   ```powershell
   & "C:\Program Files\PostgreSQL\14\bin\psql.exe" --version
   ```

3. **Reinstall PostgreSQL:**
   - Uninstall from Control Panel
   - Reinstall and make sure to check "Add to PATH"

4. **Use pgAdmin:**
   - PostgreSQL installer includes pgAdmin
   - Use it to verify PostgreSQL is working
   - Create database through pgAdmin GUI

