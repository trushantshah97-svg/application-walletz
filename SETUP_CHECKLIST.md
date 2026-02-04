# WalletZ Setup Checklist

Quick reference checklist for setting up WalletZ locally.

## ✅ Prerequisites Installation

- [ ] **Node.js 18+** installed
  ```bash
  node --version  # Should show v18.x.x or higher
  ```

- [ ] **npm** installed
  ```bash
  npm --version   # Should show 9.x.x or higher
  ```

- [ ] **PostgreSQL 14+** installed
  ```bash
  psql --version  # Should show PostgreSQL 14.x or higher
  ```

- [ ] **PostgreSQL service running**
  - Windows: Check Services panel
  - macOS: `brew services list | grep postgresql`
  - Linux: `sudo systemctl status postgresql`

---

## ✅ Backend Setup

- [ ] **Navigate to project root**
  ```bash
  cd walletZ
  ```

- [ ] **Install backend dependencies**
  ```bash
  npm install
  ```

- [ ] **Create .env file**
  ```bash
  cp .env.example .env
  ```

- [ ] **Configure .env file**
  - [ ] Set `DB_HOST=localhost`
  - [ ] Set `DB_PORT=5432`
  - [ ] Set `DB_NAME=walletz`
  - [ ] Set `DB_USER=postgres` (or your PostgreSQL username)
  - [ ] Set `DB_PASSWORD=your_postgres_password`
  - [ ] Set `JWT_SECRET` (generate random string)
  - [ ] Set `ENCRYPTION_KEY` (32+ character string)

- [ ] **Create database**
  ```bash
  createdb walletz
  # Or: psql -U postgres -c "CREATE DATABASE walletz;"
  ```

- [ ] **Run database migrations**
  ```bash
  psql -U postgres -d walletz -f migrations/001_initial_schema.sql
  ```

- [ ] **Verify database tables created**
  ```bash
  psql -U postgres -d walletz -c "\dt"
  # Should show: users, wallets, transactions, admin_ledger, etc.
  ```

- [ ] **Test backend starts**
  ```bash
  npm run dev
  # Should see: "WalletZ server running on port 3000"
  # Press Ctrl+C to stop
  ```

---

## ✅ Frontend Setup

- [ ] **Navigate to frontend directory**
  ```bash
  cd frontend
  ```

- [ ] **Install frontend dependencies**
  ```bash
  npm install
  ```

- [ ] **Create .env file (optional)**
  ```bash
  echo "VITE_API_URL=http://localhost:3000" > .env
  ```

- [ ] **Test frontend builds**
  ```bash
  npm run build
  # Should complete without errors
  ```

---

## ✅ Final Verification

- [ ] **Backend health check**
  ```bash
  # In project root
  npm run dev
  # In another terminal:
  curl http://localhost:3000/health
  # Should return: {"status":"ok","timestamp":"..."}
  ```

- [ ] **Frontend starts**
  ```bash
  # In frontend directory
  npm run dev
  # Should open http://localhost:3001
  ```

- [ ] **Can access frontend**
  - Open browser: http://localhost:3001
  - Should see login/register page

- [ ] **Can register a user**
  - Fill registration form
  - Submit
  - Should redirect to dashboard

- [ ] **Can view wallets**
  - After login, should see wallet balances
  - Should show INR, GBP, USD wallets

---

## 🚀 Running the Project

### Terminal 1: Backend
```bash
cd walletZ
npm run dev
```

### Terminal 2: Frontend
```bash
cd walletZ/frontend
npm run dev
```

### Access
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

---

## ❌ Common Issues

### Database Connection Failed
- [ ] PostgreSQL service is running
- [ ] Database `walletz` exists
- [ ] DB_USER and DB_PASSWORD correct in .env
- [ ] Port 5432 is not blocked by firewall

### Port Already in Use
- [ ] Kill process on port 3000 (backend)
- [ ] Kill process on port 3001 (frontend)
- [ ] Or change ports in configuration

### Module Not Found
- [ ] Run `npm install` in both root and frontend directories
- [ ] Delete `node_modules` and reinstall if needed

### Frontend Can't Connect to Backend
- [ ] Backend is running on port 3000
- [ ] Check VITE_API_URL in frontend/.env
- [ ] Check browser console for CORS errors

---

## 📚 Next Steps

Once setup is complete:

1. ✅ Read [PREREQUISITES.md](./docs/PREREQUISITES.md) for detailed info
2. ✅ Follow [QUICK_START.md](./docs/QUICK_START.md) for usage
3. ✅ Check [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for API details
4. ✅ Review [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system design

---

## 🆘 Need Help?

- Check error messages in terminal
- Review logs in `combined.log` and `error.log`
- Verify all prerequisites are correctly installed
- See troubleshooting section in [PREREQUISITES.md](./docs/PREREQUISITES.md)

