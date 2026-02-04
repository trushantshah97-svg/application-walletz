# WalletZ - Prerequisites & Setup Guide

Complete list of prerequisites and setup instructions to run WalletZ locally.

## System Requirements

### Operating System
- ✅ **Windows 10/11** (tested on Windows 10)
- ✅ **macOS** 10.15+ (Catalina or later)
- ✅ **Linux** (Ubuntu 20.04+, Debian 10+, or similar)

### Minimum Hardware
- **RAM**: 4GB minimum, 8GB recommended
- **Disk Space**: 2GB free space
- **CPU**: Any modern processor (2015+)

---

## Required Software

### 1. Node.js

**Version**: Node.js 18.0.0 or higher

**Installation:**

**Windows:**
- Download from: https://nodejs.org/
- Choose LTS version (recommended)
- Run installer and follow prompts
- **Important**: Restart PowerShell after installation
- Verify installation:
  ```powershell
  node --version
  npm --version
  ```
  
  **If command not found**: Close and reopen PowerShell, or restart computer

**macOS:**
```bash
# Using Homebrew (recommended)
brew install node@18

# Or download from nodejs.org
```

**Linux (Ubuntu/Debian):**
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

**Verify Installation:**
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

---

### 2. PostgreSQL

**Version**: PostgreSQL 14.0 or higher (12+ also works)

**Installation:**

**Windows:**
- Download from: https://www.postgresql.org/download/windows/
- Run installer
- Remember the password you set for `postgres` user
- PostgreSQL service will start automatically
- Default port: 5432

**macOS:**
```bash
# Using Homebrew (recommended)
brew install postgresql@14
brew services start postgresql@14

# Or download Postgres.app from postgresapp.com
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Verify Installation:**
```bash
# Windows (PowerShell)
psql --version

# macOS/Linux
psql --version

# Should show PostgreSQL 14.x or higher
```

**Create Database User (if needed):**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create user (optional, can use default 'postgres' user)
CREATE USER walletz_user WITH PASSWORD 'your_password';
CREATE DATABASE walletz OWNER walletz_user;
\q
```

---

### 3. Git (Optional but Recommended)

**Installation:**

**Windows:**
- Download from: https://git-scm.com/download/win
- Use Git Bash for terminal commands

**macOS:**
```bash
# Usually pre-installed, or:
brew install git
```

**Linux:**
```bash
sudo apt install git
```

**Verify:**
```bash
git --version
```

---

## Development Tools (Optional but Recommended)

### Code Editor
- **Visual Studio Code** (recommended): https://code.visualstudio.com/
- **WebStorm**: https://www.jetbrains.com/webstorm/
- **Sublime Text**: https://www.sublimetext.com/

### VS Code Extensions (Recommended)
- ESLint
- Prettier
- TypeScript and JavaScript Language Features
- PostgreSQL (for database management)

### Database Management Tools (Optional)
- **pgAdmin 4**: https://www.pgadmin.org/download/
- **DBeaver**: https://dbeaver.io/download/
- **TablePlus**: https://tableplus.com/

---

## Project Setup Checklist

### Step 1: Clone/Download Project

If using Git:
```bash
git clone <repository-url>
cd walletZ
```

Or download and extract the project folder.

### Step 2: Backend Setup

1. **Navigate to project root:**
   ```bash
   cd walletZ
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   # Copy example file
   cp .env.example .env
   
   # Edit .env file with your configuration
   ```

4. **Required .env variables:**
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=walletz
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   
   # JWT Secret (generate a random string)
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   
   # Encryption Key (32+ characters)
   ENCRYPTION_KEY=your_32_character_encryption_key_here
   ```

5. **Create database:**
   ```bash
   # Windows (PowerShell)
   createdb -U postgres walletz
   
   # macOS/Linux
   createdb walletz
   
   # Or using psql
   psql -U postgres
   CREATE DATABASE walletz;
   \q
   ```

6. **Run database migrations:**
   ```bash
   psql -U postgres -d walletz -f migrations/001_initial_schema.sql
   ```

7. **Verify database setup:**
   ```bash
   psql -U postgres -d walletz -c "\dt"
   # Should show tables: users, wallets, transactions, etc.
   ```

### Step 3: Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment (optional):**
   ```bash
   # Create .env file (optional)
   echo "VITE_API_URL=http://localhost:3000" > .env
   ```

---

## Quick Verification

### Verify All Prerequisites

Run these commands to verify everything is installed:

```bash
# Check Node.js
node --version    # Should be v18.x.x or higher
npm --version    # Should be 9.x.x or higher

# Check PostgreSQL
psql --version   # Should be PostgreSQL 14.x or higher

# Check if PostgreSQL is running
# Windows
Get-Service postgresql*

# macOS/Linux
sudo systemctl status postgresql
# or
brew services list | grep postgresql
```

### Test Database Connection

```bash
# Connect to PostgreSQL
psql -U postgres

# List databases
\l

# Connect to walletz database
\c walletz

# List tables
\dt

# Exit
\q
```

---

## Running the Project

### Terminal 1: Backend

```bash
# In project root
npm run dev
```

**Expected output:**
```
WalletZ server running on port 3000
Environment: development
```

### Terminal 2: Frontend

```bash
# In frontend directory
cd frontend
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: use --host to expose
```

### Access Application

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

---

## Troubleshooting

### Node.js Issues

**Problem**: `node: command not found`
- **Solution**: Add Node.js to PATH or reinstall Node.js

**Problem**: Wrong Node.js version
- **Solution**: Install Node.js 18+ from nodejs.org

### PostgreSQL Issues

**Problem**: `psql: command not found`
- **Solution**: Add PostgreSQL bin directory to PATH
  - Windows: `C:\Program Files\PostgreSQL\14\bin`
  - macOS: `/usr/local/bin` or `/opt/homebrew/bin`
  - Linux: Usually already in PATH

**Problem**: `FATAL: password authentication failed`
- **Solution**: Check DB_PASSWORD in .env matches PostgreSQL password

**Problem**: `FATAL: database "walletz" does not exist`
- **Solution**: Create database: `createdb walletz`

**Problem**: PostgreSQL service not running
- **Windows**: Start service from Services panel
- **macOS**: `brew services start postgresql@14`
- **Linux**: `sudo systemctl start postgresql`

### Port Already in Use

**Problem**: `Error: listen EADDRINUSE: address already in use :::3000`
- **Solution**: 
  - Kill process using port 3000
  - Or change PORT in .env file

**Windows:**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:3000 | xargs kill
```

### Database Connection Errors

**Problem**: `Connection refused` or `ECONNREFUSED`
- **Solution**: 
  1. Verify PostgreSQL is running
  2. Check DB_HOST and DB_PORT in .env
  3. Verify database exists
  4. Check firewall settings

**Problem**: `password authentication failed`
- **Solution**: 
  1. Verify DB_USER and DB_PASSWORD in .env
  2. Reset PostgreSQL password if needed:
     ```bash
     psql -U postgres
     ALTER USER postgres PASSWORD 'new_password';
     ```

### Frontend Build Issues

**Problem**: `Cannot find module` errors
- **Solution**: 
  ```bash
  cd frontend
  rm -rf node_modules package-lock.json
  npm install
  ```

**Problem**: Frontend can't connect to backend
- **Solution**: 
  1. Verify backend is running on port 3000
  2. Check VITE_API_URL in frontend/.env
  3. Check CORS settings in backend

---

## Complete Setup Script (Linux/macOS)

```bash
#!/bin/bash

# WalletZ Setup Script

echo "=== WalletZ Setup ==="

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    exit 1
fi
echo "✅ npm $(npm --version)"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL not found. Please install PostgreSQL 14+"
    exit 1
fi
echo "✅ PostgreSQL $(psql --version)"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Create .env if not exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your database credentials"
fi

# Check if database exists
echo "🔍 Checking database..."
if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw walletz; then
    echo "✅ Database 'walletz' exists"
else
    echo "📝 Creating database..."
    createdb walletz
    echo "✅ Database created"
fi

# Run migrations
echo "📊 Running database migrations..."
psql -U postgres -d walletz -f migrations/001_initial_schema.sql

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your database credentials"
echo "2. Start backend: npm run dev"
echo "3. Start frontend: cd frontend && npm run dev"
```

---

## Summary Checklist

Before running the project, ensure you have:

- [ ] **Node.js 18+** installed and verified
- [ ] **npm** installed and verified
- [ ] **PostgreSQL 14+** installed and running
- [ ] **Database created** (`walletz`)
- [ ] **Database migrations run** (schema applied)
- [ ] **Backend dependencies installed** (`npm install`)
- [ ] **Frontend dependencies installed** (`cd frontend && npm install`)
- [ ] **.env file configured** with database credentials
- [ ] **Backend can connect to database** (test connection)
- [ ] **Ports 3000 and 3001 available** (or configured differently)

---

## Need Help?

If you encounter issues:

1. Check the troubleshooting section above
2. Review error messages in console/logs
3. Verify all prerequisites are installed correctly
4. Check database connection settings
5. Review [QUICK_START.md](./QUICK_START.md) for detailed setup

---

## Next Steps

Once all prerequisites are met:

1. ✅ Follow [QUICK_START.md](./QUICK_START.md) for detailed setup
2. ✅ Read [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API usage
3. ✅ Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design

Happy coding! 🚀

