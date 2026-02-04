# Quick Fix: PostgreSQL Not Found on Windows

## The Problem
```
psql : The term 'psql' is not recognized
```

This means PostgreSQL is either:
1. Not installed, OR
2. Installed but not in your PATH

## Quick Solutions

### Solution 1: Check if PostgreSQL is Installed

```powershell
# Check if PostgreSQL exists
Test-Path "C:\Program Files\PostgreSQL\14\bin\psql.exe"
# Or for version 15:
Test-Path "C:\Program Files\PostgreSQL\15\bin\psql.exe"
```

If it returns `True`, PostgreSQL is installed but not in PATH. Go to Solution 2.

If it returns `False`, PostgreSQL is not installed. Go to Solution 3.

---

### Solution 2: Add PostgreSQL to PATH (If Already Installed)

**Quick Fix (Current Session Only):**
```powershell
# Replace '14' with your PostgreSQL version (14, 15, etc.)
$env:Path += ";C:\Program Files\PostgreSQL\14\bin"
psql --version
```

**Permanent Fix (System-wide):**

**Option A: Using PowerShell (Run as Administrator)**
```powershell
# Run PowerShell as Administrator (Right-click → Run as Administrator)
[Environment]::SetEnvironmentVariable(
    "Path",
    $env:Path + ";C:\Program Files\PostgreSQL\14\bin",
    [EnvironmentVariableTarget]::Machine
)
```
Then **restart PowerShell** and test:
```powershell
psql --version
```

**Option B: Using GUI**
1. Press `Win + X`, select "System"
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "System variables", find "Path"
5. Click "Edit"
6. Click "New"
7. Add: `C:\Program Files\PostgreSQL\14\bin`
   (Replace `14` with your version)
8. Click "OK" on all dialogs
9. **Close and reopen PowerShell**

---

### Solution 3: Install PostgreSQL

1. **Download:**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download PostgreSQL 14 or 15

2. **Install:**
   - Run the downloaded `.exe` file
   - **Important**: During installation, if you see an option to "Add to PATH", check it
   - Set a password for `postgres` user (remember this!)
   - Use default port `5432`
   - Complete installation

3. **Verify:**
   ```powershell
   # Close and reopen PowerShell, then:
   psql --version
   ```

---

### Solution 4: Use Full Path (Temporary Workaround)

If you need to use PostgreSQL immediately without fixing PATH:

```powershell
# Replace '14' with your version
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" --version

# To create database:
& "C:\Program Files\PostgreSQL\14\bin\createdb.exe" -U postgres walletz

# To run migrations:
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -d walletz -f migrations\001_initial_schema.sql
```

---

## Verify PostgreSQL Service is Running

```powershell
# Check PostgreSQL service
Get-Service postgresql*

# If not running, start it:
Start-Service postgresql-x64-14
# (Replace '14' with your version)
```

---

## Complete Setup After Fixing PATH

Once `psql --version` works:

```powershell
# 1. Create database
createdb -U postgres walletz

# 2. Run migrations
psql -U postgres -d walletz -f migrations\001_initial_schema.sql

# 3. Verify
psql -U postgres -d walletz -c "\dt"
```

---

## Still Having Issues?

1. **Check PostgreSQL Installation:**
   ```powershell
   # List PostgreSQL directories
   Get-ChildItem "C:\Program Files\PostgreSQL\" -Directory
   ```

2. **Check Services:**
   ```powershell
   Get-Service | Where-Object {$_.Name -like "*postgres*"}
   ```

3. **Use pgAdmin (GUI Tool):**
   - PostgreSQL installer includes pgAdmin
   - Open pgAdmin from Start Menu
   - Connect to PostgreSQL server
   - Create database through GUI

4. **See Detailed Guide:**
   - Check [docs/WINDOWS_SETUP.md](./docs/WINDOWS_SETUP.md) for complete Windows setup guide

---

## Next Steps

Once PostgreSQL is working:
1. ✅ Continue with backend setup
2. ✅ Create database: `createdb -U postgres walletz`
3. ✅ Run migrations: `psql -U postgres -d walletz -f migrations\001_initial_schema.sql`
4. ✅ Follow [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)

