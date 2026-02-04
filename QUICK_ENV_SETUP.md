# Quick .env File Setup

## The Problem
```
Cannot find path '.env.example' because it does not exist.
```

## Solution: Create .env File Manually

### Option 1: Create .env File Directly (Recommended)

Run this in PowerShell:

```powershell
# Create .env file
@"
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

# Administrator Bank Account
ADMIN_BANK_ACCOUNT_NUMBER=admin_account_number
ADMIN_BANK_ROUTING_NUMBER=admin_routing_number
ADMIN_BANK_NAME=WalletZ_Administrator_Bank

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
"@ | Out-File -FilePath .env -Encoding utf8
```

### Option 2: Use Notepad

```powershell
# Create empty file
New-Item -Path .env -ItemType File

# Open in Notepad
notepad .env
```

Then paste this content:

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

# Administrator Bank Account
ADMIN_BANK_ACCOUNT_NUMBER=admin_account_number
ADMIN_BANK_ROUTING_NUMBER=admin_routing_number
ADMIN_BANK_NAME=WalletZ_Administrator_Bank

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Option 3: Use the Setup Script

```powershell
# Run the setup script
.\CREATE_ENV.ps1
```

---

## After Creating .env File

### 1. Generate Secrets

Open a new PowerShell window and run:

```powershell
# Generate JWT Secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate Encryption Key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Edit .env File

```powershell
notepad .env
```

**Update these values:**
- `DB_PASSWORD` = Your PostgreSQL password
- `JWT_SECRET` = Paste the generated JWT secret
- `ENCRYPTION_KEY` = Paste the generated encryption key

### 3. Save and Continue

Save the file and continue with the setup steps in [RUN_PROJECT.md](./RUN_PROJECT.md).

---

## Quick Copy-Paste Template

Copy this entire block and save as `.env`:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=walletz
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
ENCRYPTION_KEY=your_32_character_encryption_key_here
ADMIN_BANK_ACCOUNT_NUMBER=admin_account_number
ADMIN_BANK_ROUTING_NUMBER=admin_routing_number
ADMIN_BANK_NAME=WalletZ_Administrator_Bank
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Remember to replace:**
- `your_postgres_password_here` with your actual PostgreSQL password
- `your_super_secret_jwt_key_change_in_production` with a generated secret
- `your_32_character_encryption_key_here` with a generated key

