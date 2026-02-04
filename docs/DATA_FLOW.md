# WalletZ Data Flow Architecture

## Overview

The WalletZ application follows a **3-tier architecture** where the frontend never directly accesses the database. All data operations go through the backend API.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  (React App - http://localhost:3001)                            │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Register   │  │    Login    │  │  Dashboard   │           │
│  │   Component  │  │  Component  │  │  Component   │           │
│  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘           │
│         │                  │                 │                   │
│         └──────────────────┴─────────────────┘                   │
│                            │                                     │
│                   ┌────────▼────────┐                            │
│                   │   API Service    │                            │
│                   │  (api.ts)        │                            │
│                   └────────┬────────┘                            │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             │ HTTP/REST API
                             │ (JSON over HTTPS)
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      BACKEND API                                 │
│  (Node.js/Express - http://localhost:3000)                      │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Routes      │  │  Middleware  │  │   Services    │         │
│  │  /api/auth    │  │  Auth, Valid │  │ UserService   │         │
│  │  /api/wallet  │  │  Audit, etc  │  │ WalletService │         │
│  │  /api/funding │  │              │  │ PaymentSvc    │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                 │                   │
│         └──────────────────┴─────────────────┘                   │
│                            │                                     │
│                   ┌────────▼────────┐                            │
│                   │ Database Config │                            │
│                   │  (database.ts)  │                            │
│                   └────────┬───────┘                            │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             │ PostgreSQL Connection
                             │ (pg library)
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    POSTGRESQL DATABASE                          │
│  (localhost:5432/walletz)                                       │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │    users     │  │   wallets    │  │ transactions │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ admin_ledger │  │payment_methods│  │ audit_logs  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

## Registration Flow Example

### Step-by-Step Data Flow

1. **User fills registration form** (Frontend)
   ```typescript
   // frontend/src/pages/Register.tsx
   const formData = {
     email: "user@example.com",
     password: "SecurePass123",
     firstName: "John",
     ...
   }
   ```

2. **Frontend sends HTTP POST request** (Frontend → Backend)
   ```typescript
   // frontend/src/services/api.ts
   const response = await api.post('/api/auth/register', formData);
   // HTTP POST http://localhost:3000/api/auth/register
   // Body: { email, password, firstName, ... }
   ```

3. **Backend receives request** (Backend Route)
   ```typescript
   // src/routes/auth.ts
   router.post('/register', validateRegister, validate, async (req, res) => {
     // Validates input
     // Calls UserService
   });
   ```

4. **Backend service processes** (Backend Service)
   ```typescript
   // src/services/userService.ts
   const result = await userService.createUser(...);
   // Hashes password
   // Generates user ID
   ```

5. **Backend executes database transaction** (Backend → Database)
   ```typescript
   // src/services/userService.ts
   return await transaction(async (client) => {
     // INSERT INTO users ...
     // INSERT INTO wallets ... (3 rows for INR, GBP, USD)
   });
   ```

6. **Database stores data** (Database)
   ```sql
   -- PostgreSQL executes:
   INSERT INTO users (id, email, password_hash, ...) VALUES (...);
   INSERT INTO wallets (user_id, currency, balance) VALUES (...);
   ```

7. **Backend returns response** (Backend → Frontend)
   ```json
   {
     "message": "User created successfully",
     "user": { "id": "...", "email": "..." },
     "token": "jwt_token_here"
   }
   ```

8. **Frontend stores token and redirects** (Frontend)
   ```typescript
   // frontend/src/context/AuthContext.tsx
   localStorage.setItem('token', response.token);
   localStorage.setItem('user', JSON.stringify(response.user));
   navigate('/dashboard');
   ```

## Key Points

### ✅ Correct Architecture

1. **Frontend has NO database connection**
   - Frontend only knows about the API endpoint URL
   - No database credentials in frontend code
   - No direct SQL queries from frontend

2. **Backend is the only database client**
   - All database operations happen in backend services
   - Database credentials only in backend `.env` file
   - Connection pooling handled by backend

3. **Secure communication**
   - JWT tokens for authentication
   - HTTPS in production
   - Input validation on both frontend and backend

### 🔒 Security Benefits

1. **Database credentials protected**
   - Never exposed to frontend
   - Only backend has database access

2. **SQL injection prevention**
   - Frontend can't execute SQL
   - Backend uses parameterized queries

3. **Authentication required**
   - All protected endpoints require JWT token
   - Token validated by backend middleware

4. **Input validation**
   - Frontend validates for UX
   - Backend validates for security

## Configuration

### Frontend Configuration
```typescript
// frontend/src/services/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
// Points to backend API, NOT database
```

### Backend Configuration
```typescript
// src/config/database.ts
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'walletz',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});
// Backend connects to database
```

## Data Persistence

### Where Data is Stored

1. **User Registration Data**
   - Frontend: Form input (temporary)
   - Backend: Validated and processed
   - Database: `users` table (permanent)

2. **Wallet Balances**
   - Frontend: Displayed from API response (temporary)
   - Backend: Fetched from database
   - Database: `wallets` table (permanent)

3. **Transactions**
   - Frontend: Displayed from API response (temporary)
   - Backend: Fetched from database
   - Database: `transactions` and `admin_ledger` tables (permanent)

4. **Authentication Token**
   - Frontend: Stored in `localStorage` (temporary, client-side)
   - Backend: Validated on each request
   - Database: Not stored (stateless JWT)

## Testing the Connection

### Verify Frontend → Backend Connection

1. **Start Backend:**
   ```bash
   npm run dev
   # Backend runs on http://localhost:3000
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   # Frontend runs on http://localhost:3001
   ```

3. **Register a user:**
   - Open http://localhost:3001
   - Fill registration form
   - Submit

4. **Check Backend Logs:**
   - You'll see the API request in backend console
   - Database query executed

5. **Verify in Database:**
   ```sql
   -- Connect to PostgreSQL
   psql -U postgres -d walletz
   
   -- Check user was created
   SELECT id, email, region FROM users;
   
   -- Check wallets were created
   SELECT user_id, currency, balance FROM wallets;
   ```

## Summary

✅ **Frontend** → Makes HTTP requests to backend API  
✅ **Backend API** → Processes requests and queries database  
✅ **Database** → Stores all persistent data  

❌ **Frontend** → Does NOT connect to database  
❌ **Frontend** → Does NOT have database credentials  
❌ **Frontend** → Does NOT execute SQL queries  

This architecture ensures:
- **Security**: Database credentials never exposed
- **Scalability**: Frontend and backend can scale independently
- **Maintainability**: Clear separation of concerns
- **Security**: All data operations validated and audited

