# WalletZ Database Schema

## Overview

PostgreSQL database with comprehensive schema for user management, multi-currency wallets, transaction ledgers, and external application integration.

## Tables

### users

User accounts with authentication and KYC information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | User unique identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| first_name | VARCHAR(100) | | User's first name |
| last_name | VARCHAR(100) | | User's last name |
| phone_number | VARCHAR(20) | | Phone number |
| country_code | VARCHAR(3) | NOT NULL, DEFAULT 'IN' | ISO country code |
| region | VARCHAR(50) | NOT NULL | Geographic region |
| kyc_status | VARCHAR(20) | DEFAULT 'pending' | KYC status: pending/verified/rejected |
| kyc_verified_at | TIMESTAMP | | KYC verification timestamp |
| is_active | BOOLEAN | DEFAULT true | Account active status |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Indexes:**
- `idx_users_email` on `email`
- `idx_users_region` on `region`
- `idx_users_country` on `country_code`

---

### wallets

Multi-currency wallet balances per user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Wallet unique identifier |
| user_id | UUID | NOT NULL, FK → users(id) | Owner user ID |
| currency | VARCHAR(3) | NOT NULL | Currency code: INR/GBP/USD |
| balance | DECIMAL(20,2) | NOT NULL, DEFAULT 0.00 | Available balance |
| locked_balance | DECIMAL(20,2) | NOT NULL, DEFAULT 0.00 | Locked balance (pending transactions) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Wallet creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Constraints:**
- UNIQUE(user_id, currency) - One wallet per currency per user

**Indexes:**
- `idx_wallets_user_id` on `user_id`
- `idx_wallets_currency` on `currency`

---

### transactions

User transaction ledger (individual transaction history).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Transaction record ID |
| transaction_id | VARCHAR(50) | UNIQUE, NOT NULL | External transaction reference |
| user_id | UUID | NOT NULL, FK → users(id) | User who owns transaction |
| wallet_id | UUID | NOT NULL, FK → wallets(id) | Wallet used |
| type | VARCHAR(20) | NOT NULL | Transaction type: credit/debit/refund |
| currency | VARCHAR(3) | NOT NULL | Transaction currency |
| amount | DECIMAL(20,2) | NOT NULL | Transaction amount |
| source | VARCHAR(50) | NOT NULL | Payment source: bank_account/credit_card/debit_card/external_app |
| source_reference | VARCHAR(255) | | Payment method reference |
| destination_reference | VARCHAR(255) | | Destination reference (for external payments) |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | Status: pending/completed/failed/cancelled |
| description | TEXT | | Transaction description |
| metadata | JSONB | | Additional transaction metadata |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Transaction creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |
| completed_at | TIMESTAMP | | Completion timestamp |

**Indexes:**
- `idx_transactions_user_id` on `user_id`
- `idx_transactions_transaction_id` on `transaction_id`
- `idx_transactions_status` on `status`
- `idx_transactions_created_at` on `created_at`
- `idx_transactions_type` on `type`

---

### admin_ledger

Administrator transaction ledger (aggregated by region/country).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Ledger entry ID |
| transaction_id | VARCHAR(50) | NOT NULL | Links to transactions.transaction_id |
| user_id | UUID | NOT NULL, FK → users(id) | User who owns transaction |
| region | VARCHAR(50) | NOT NULL | Geographic region |
| country_code | VARCHAR(3) | NOT NULL | ISO country code |
| type | VARCHAR(20) | NOT NULL | Transaction type: credit/debit/refund |
| currency | VARCHAR(3) | NOT NULL | Transaction currency |
| amount | DECIMAL(20,2) | NOT NULL | Transaction amount |
| source | VARCHAR(50) | NOT NULL | Payment source |
| destination | VARCHAR(50) | | Destination (for external payments) |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | Status: pending/completed/failed |
| admin_bank_account | VARCHAR(255) | | Administrator bank account reference |
| external_bank_account | VARCHAR(255) | | External merchant bank account |
| description | TEXT | | Transaction description |
| metadata | JSONB | | Additional metadata |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Entry creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |
| completed_at | TIMESTAMP | | Completion timestamp |

**Indexes:**
- `idx_admin_ledger_user_id` on `user_id`
- `idx_admin_ledger_region` on `region`
- `idx_admin_ledger_country` on `country_code`
- `idx_admin_ledger_transaction_id` on `transaction_id`
- `idx_admin_ledger_status` on `status`
- `idx_admin_ledger_created_at` on `created_at`

---

### payment_methods

PCI-DSS compliant payment method storage (no raw card numbers).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Payment method ID |
| user_id | UUID | NOT NULL, FK → users(id) | Owner user ID |
| type | VARCHAR(20) | NOT NULL | Type: bank_account/credit_card/debit_card |
| provider | VARCHAR(50) | | Bank name or card network |
| last_four_digits | VARCHAR(4) | | Last 4 digits for display |
| encrypted_token | TEXT | | Encrypted token/reference (not raw card) |
| is_default | BOOLEAN | DEFAULT false | Default payment method flag |
| is_active | BOOLEAN | DEFAULT true | Active status |
| expires_at | TIMESTAMP | | Expiration date (for cards) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Indexes:**
- `idx_payment_methods_user_id` on `user_id`

---

### external_applications

OAuth2 client registrations for external applications.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Application ID |
| name | VARCHAR(255) | NOT NULL | Application name |
| client_id | VARCHAR(255) | UNIQUE, NOT NULL | OAuth2 client ID |
| client_secret_hash | VARCHAR(255) | NOT NULL | Hashed client secret |
| hmac_secret_hash | VARCHAR(255) | | Hashed HMAC secret |
| redirect_uris | TEXT[] | | OAuth2 redirect URIs |
| is_active | BOOLEAN | DEFAULT true | Active status |
| rate_limit_per_minute | INTEGER | DEFAULT 100 | Rate limit configuration |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Last update time |

**Indexes:**
- `idx_external_apps_client_id` on `client_id`

---

### oauth2_tokens

OAuth2 access and refresh token management.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Token record ID |
| user_id | UUID | FK → users(id) | Associated user (if applicable) |
| external_app_id | UUID | FK → external_applications(id) | External application |
| access_token_hash | VARCHAR(255) | NOT NULL | Hashed access token |
| refresh_token_hash | VARCHAR(255) | | Hashed refresh token |
| expires_at | TIMESTAMP | NOT NULL | Token expiration time |
| scope | TEXT | | OAuth2 scopes |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Creation time |

**Indexes:**
- `idx_oauth2_tokens_user_id` on `user_id`
- `idx_oauth2_tokens_external_app_id` on `external_app_id`

---

### audit_logs

Comprehensive audit trail for all API requests.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Log entry ID |
| user_id | UUID | FK → users(id) | User who made request (if authenticated) |
| action | VARCHAR(100) | NOT NULL | Action performed (e.g., "POST /api/funding") |
| resource_type | VARCHAR(50) | | Resource type |
| resource_id | VARCHAR(255) | | Resource identifier |
| ip_address | VARCHAR(45) | | Client IP address |
| user_agent | TEXT | | User agent string |
| request_body | JSONB | | Sanitized request body |
| response_status | INTEGER | | HTTP response status code |
| error_message | TEXT | | Error message (if any) |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Log entry time |

**Indexes:**
- `idx_audit_logs_user_id` on `user_id`
- `idx_audit_logs_action` on `action`
- `idx_audit_logs_created_at` on `created_at`

---

## Relationships

```
users (1) ──→ (N) wallets
users (1) ──→ (N) transactions
users (1) ──→ (N) payment_methods
users (1) ──→ (N) admin_ledger
users (1) ──→ (N) oauth2_tokens
users (1) ──→ (N) audit_logs

wallets (1) ──→ (N) transactions

external_applications (1) ──→ (N) oauth2_tokens

transactions (1) ──→ (1) admin_ledger (via transaction_id)
```

---

## Database Functions

### update_updated_at_column()

Automatically updates the `updated_at` timestamp on row updates.

**Applied to:**
- users
- wallets
- payment_methods
- transactions
- admin_ledger
- external_applications

---

## Data Integrity

### Constraints

1. **Unique Constraints:**
   - `users.email` - One account per email
   - `wallets(user_id, currency)` - One wallet per currency per user
   - `transactions.transaction_id` - Unique transaction references
   - `external_applications.client_id` - Unique OAuth2 client IDs

2. **Foreign Key Constraints:**
   - All foreign keys have `ON DELETE CASCADE` or `ON DELETE SET NULL` as appropriate
   - Ensures referential integrity

3. **Check Constraints:**
   - Currency values restricted to: INR, GBP, USD
   - Transaction types restricted to: credit, debit, refund
   - Status values restricted to: pending, completed, failed, cancelled

---

## Migration Script

The initial schema is provided in `migrations/001_initial_schema.sql`.

To apply:
```bash
psql -U postgres -d walletz -f migrations/001_initial_schema.sql
```

---

## Sample Queries

### Get user wallet balances
```sql
SELECT currency, balance, locked_balance
FROM wallets
WHERE user_id = 'user-uuid'
ORDER BY currency;
```

### Get transaction history
```sql
SELECT transaction_id, type, currency, amount, status, created_at
FROM transactions
WHERE user_id = 'user-uuid'
ORDER BY created_at DESC
LIMIT 50;
```

### Get admin ledger by region
```sql
SELECT transaction_id, user_id, type, currency, amount, status
FROM admin_ledger
WHERE region = 'North America'
ORDER BY created_at DESC;
```

### Get transactions grouped by region
```sql
SELECT region, currency, 
       SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END) as total_credits,
       SUM(CASE WHEN type = 'debit' THEN amount ELSE 0 END) as total_debits
FROM admin_ledger
WHERE status = 'completed'
GROUP BY region, currency;
```

