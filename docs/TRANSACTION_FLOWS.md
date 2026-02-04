# WalletZ Transaction Flows

This document describes the detailed transaction flows for various operations in WalletZ.

## 1. User Registration Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │ POST /api/auth/register
     │ { email, password, ... }
     ▼
┌─────────────────┐
│  UserService     │
│  .createUser()   │
└────┬────────────┘
     │
     ├─► Hash password (bcrypt)
     ├─► Create user record
     ├─► Create wallets (INR, GBP, USD)
     └─► Generate JWT token
     │
     ▼
┌─────────┐
│ Client  │
│ Receives│
│ token   │
└─────────┘
```

**Database Changes:**
- 1 row inserted into `users`
- 3 rows inserted into `wallets` (one per currency)

---

## 2. Wallet Funding Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │ POST /api/funding
     │ { currency, amount, source, ... }
     ▼
┌─────────────────┐
│ PaymentService   │
│ .processFunding()│
└────┬────────────┘
     │
     ├─► Validate user exists
     ├─► Get wallet
     │
     │ BEGIN TRANSACTION
     │
     ├─► Create transaction (status: pending)
     │   └─► INSERT INTO transactions
     │
     ├─► Credit wallet balance
     │   └─► UPDATE wallets SET balance = balance + amount
     │
     ├─► Update transaction (status: completed)
     │   └─► UPDATE transactions SET status = 'completed'
     │
     ├─► Create admin ledger entry
     │   └─► INSERT INTO admin_ledger
     │
     └─► Simulate bank deposit
     │
     COMMIT TRANSACTION
     │
     ▼
┌─────────┐
│ Client  │
│ Receives│
│ txn ID  │
└─────────┘
```

**Database Changes:**
- 1 row inserted into `transactions` (user ledger)
- 1 row inserted into `admin_ledger` (administrator ledger)
- 1 row updated in `wallets` (balance increased)
- 1 row inserted into `audit_logs`

**Transaction States:**
1. `pending` → Created
2. `completed` → Wallet credited, admin ledger updated

---

## 3. External Payment Flow

```
┌──────────────────┐
│ External App     │
└────┬─────────────┘
     │ POST /api/external/charge
     │ { userId, currency, amount, ... }
     ▼
┌─────────────────┐
│ Authenticate    │
│ (OAuth2/HMAC)   │
└────┬────────────┘
     │
     ├─► Check idempotency key (if provided)
     │   └─► If exists, return existing transaction
     │
     ▼
┌─────────────────┐
│ PaymentService   │
│ .processExternal │
│ Payment()        │
└────┬────────────┘
     │
     ├─► Validate user exists
     ├─► Get wallet
     ├─► Check sufficient balance
     │
     │ BEGIN TRANSACTION
     │
     ├─► Lock balance
     │   └─► UPDATE wallets SET locked_balance = locked_balance + amount
     │
     ├─► Create transaction (status: pending)
     │   └─► INSERT INTO transactions
     │
     ├─► Debit wallet
     │   └─► UPDATE wallets SET balance = balance - amount
     │
     ├─► Unlock balance
     │   └─► UPDATE wallets SET locked_balance = locked_balance - amount
     │
     ├─► Update transaction (status: completed)
     │   └─► UPDATE transactions SET status = 'completed'
     │
     ├─► Create admin ledger entry
     │   └─► INSERT INTO admin_ledger
     │
     └─► Transfer funds (admin account → merchant account)
     │
     COMMIT TRANSACTION
     │
     ▼
┌──────────────────┐
│ External App     │
│ Receives txn ID  │
└──────────────────┘
```

**Database Changes:**
- 1 row inserted into `transactions` (user ledger)
- 1 row inserted into `admin_ledger` (administrator ledger)
- 1 row updated in `wallets` (balance decreased)
- 1 row inserted into `audit_logs`

**Balance Locking:**
- Balance is locked before debit to prevent race conditions
- Locked balance prevents other transactions from using the same funds
- Lock is released after successful debit

**Idempotency:**
- If same `idempotencyKey` used, returns existing transaction
- Prevents duplicate charges
- Valid for 24 hours

---

## 4. Multi-Currency Balance Management

```
User Wallet Structure:
┌─────────────────────────────────────┐
│ User: john@example.com              │
├─────────────────────────────────────┤
│ Wallet 1: INR                       │
│   Balance: 10,000.00                │
│   Locked: 0.00                      │
│   Available: 10,000.00              │
├─────────────────────────────────────┤
│ Wallet 2: GBP                       │
│   Balance: 500.00                   │
│   Locked: 0.00                      │
│   Available: 500.00                 │
├─────────────────────────────────────┤
│ Wallet 3: USD                       │
│   Balance: 250.00                   │
│   Locked: 0.00                      │
│   Available: 250.00                 │
└─────────────────────────────────────┘
```

**Operations:**
- Each currency has separate balance
- Operations are currency-specific
- No automatic currency conversion (future enhancement)

---

## 5. Dual Ledger System

### User Ledger (transactions table)

```
Purpose: Individual user transaction history
Grouping: By user_id
Use Case: User dashboard, transaction history

Example Entry:
{
  transaction_id: "TXN-123",
  user_id: "user-123",
  type: "credit",
  currency: "USD",
  amount: 100.00,
  source: "credit_card",
  status: "completed"
}
```

### Administrator Ledger (admin_ledger table)

```
Purpose: Aggregated view for reporting and reconciliation
Grouping: By region, country_code, user_id
Use Case: Financial reporting, reconciliation, compliance

Example Entry:
{
  transaction_id: "TXN-123",
  user_id: "user-123",
  region: "North America",
  country_code: "US",
  type: "credit",
  currency: "USD",
  amount: 100.00,
  source: "credit_card",
  admin_bank_account: "ADMIN_ACC_123",
  status: "completed"
}
```

**Reporting Queries:**

```sql
-- Total credits by region
SELECT region, currency, SUM(amount) as total
FROM admin_ledger
WHERE type = 'credit' AND status = 'completed'
GROUP BY region, currency;

-- Total debits by region
SELECT region, currency, SUM(amount) as total
FROM admin_ledger
WHERE type = 'debit' AND status = 'completed'
GROUP BY region, currency;

-- User transactions in region
SELECT user_id, COUNT(*) as transaction_count, SUM(amount) as total
FROM admin_ledger
WHERE region = 'North America'
GROUP BY user_id;
```

---

## 6. Error Handling Flow

```
┌─────────┐
│ Request │
└────┬────┘
     │
     ▼
┌─────────────────┐
│ Validation      │
└────┬────────────┘
     │
     ├─► Invalid? → 400 Bad Request
     │
     ▼
┌─────────────────┐
│ Authentication   │
└────┬────────────┘
     │
     ├─► Invalid? → 401 Unauthorized
     │
     ▼
┌─────────────────┐
│ Business Logic   │
└────┬────────────┘
     │
     ├─► Insufficient balance? → 400 Bad Request
     ├─► User not found? → 404 Not Found
     ├─► Database error? → 500 Internal Server Error
     │
     ▼
┌─────────────────┐
│ Success Response │
└─────────────────┘
```

**Error States:**
- Transaction marked as `failed` on error
- Balance rollback in transaction (automatic via DB transaction)
- Error logged in `audit_logs`
- User receives error message (sanitized)

---

## 7. Idempotency Flow

```
┌──────────────────┐
│ External App     │
│ Request 1        │
│ idempotencyKey:  │
│ "key-123"        │
└────┬─────────────┘
     │
     ▼
┌─────────────────┐
│ Check Cache     │
│ & Database      │
└────┬────────────┘
     │
     ├─► Not found → Process transaction
     │   └─► Store result with key
     │
     ▼
┌──────────────────┐
│ External App     │
│ Request 2        │
│ (duplicate)      │
│ idempotencyKey:  │
│ "key-123"        │
└────┬─────────────┘
     │
     ▼
┌─────────────────┐
│ Check Cache     │
│ & Database      │
└────┬────────────┘
     │
     ├─► Found → Return existing transaction
     │   (No new transaction created)
     │
     ▼
┌──────────────────┐
│ External App    │
│ Receives same   │
│ transaction ID  │
└──────────────────┘
```

**Benefits:**
- Prevents duplicate charges
- Safe to retry failed requests
- 24-hour cache validity

---

## 8. Audit Logging Flow

```
Every API Request:
┌─────────┐
│ Request │
└────┬────┘
     │
     ▼
┌─────────────────┐
│ Audit Middleware│
└────┬────────────┘
     │
     ├─► Capture request details
     │   - user_id (if authenticated)
     │   - IP address
     │   - user agent
     │   - request body (sanitized)
     │
     │
     ▼
┌─────────────────┐
│ Process Request  │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Capture Response│
│ - status code   │
│ - error message │
└────┬────────────┘
     │
     ▼
┌─────────────────┐
│ Insert Audit Log│
│ (async, non-     │
│  blocking)       │
└─────────────────┘
```

**Audit Log Entry:**
```json
{
  "user_id": "user-123",
  "action": "POST /api/funding",
  "ip_address": "192.168.1.1",
  "user_agent": "curl/7.68.0",
  "request_body": {
    "currency": "USD",
    "amount": 100.00,
    "source": "credit_card",
    "password": "***REDACTED***"
  },
  "response_status": 201,
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

## 9. Bank Transfer Simulation

Currently, bank transfers are simulated. In production, this would integrate with:

```
┌─────────────────┐
│ PaymentService   │
│ .simulateBank    │
│ Transfer()       │
└────┬────────────┘
     │
     ├─► Production: Call Payment Gateway API
     │   - Stripe
     │   - Razorpay
     │   - Banking API
     │
     ├─► Development: Log transfer
     │
     └─► Update admin ledger with transfer details
```

**Future Integration:**
- Real-time bank transfers
- Webhook notifications for transfer status
- Reconciliation with bank statements

---

## Summary

All transaction flows follow these principles:

1. **Atomicity**: Database transactions ensure all-or-nothing operations
2. **Consistency**: Dual ledger system maintains data consistency
3. **Isolation**: Balance locking prevents race conditions
4. **Durability**: All transactions persisted to database
5. **Auditability**: Complete audit trail for compliance
6. **Idempotency**: Safe retry mechanism for external APIs

