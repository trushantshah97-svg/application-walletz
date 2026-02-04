# WalletZ Architecture Documentation

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Applications                      │
│  (Web App, Mobile App, External Applications via API)           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTPS/TLS
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    API Gateway / Load Balancer                  │
│              (Rate Limiting, SSL Termination)                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    WalletZ Application Layer                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Auth API   │  │  Wallet API  │  │ External API │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │              Business Logic Services                  │      │
│  │  • UserService  • WalletService  • PaymentService    │      │
│  │  • TransactionService                                 │      │
│  └──────────────────────────────────────────────────────┘      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │              Security & Middleware                     │      │
│  │  • JWT Auth  • HMAC Verification  • Audit Logging     │      │
│  │  • Rate Limiting  • Encryption                        │      │
│  └──────────────────────────────────────────────────────┘      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      PostgreSQL Database                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │    Users     │  │   Wallets    │  │ Transactions │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Admin Ledger │  │ Payment Meth │  │ External Apps│         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│  ┌──────────────┐                                              │
│  │  Audit Logs  │                                              │
│  └──────────────┘                                              │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │
┌────────────────────────────▼────────────────────────────────────┐
│              External Services (Future Integration)             │
│  • Payment Gateways (Stripe, Razorpay, etc.)                    │
│  • Banking APIs                                                 │
│  • KYC/AML Services                                             │
│  • FX Rate Services                                              │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Application Layer

#### Routes (`src/routes/`)
- **auth.ts**: User registration and authentication
- **wallet.ts**: Wallet balance queries
- **funding.ts**: Wallet funding operations
- **transactions.ts**: Transaction history
- **externalPayment.ts**: External application payment API

#### Services (`src/services/`)
- **UserService**: User account management, authentication
- **WalletService**: Multi-currency wallet operations
- **TransactionService**: Transaction and ledger management
- **PaymentService**: Payment processing orchestration

#### Middleware (`src/middleware/`)
- **auth.ts**: JWT and OAuth2 authentication
- **audit.ts**: Request/response audit logging
- **validation.ts**: Input validation and sanitization

### 2. Data Layer

#### Database Schema

**Core Tables:**
- `users`: User accounts with KYC status
- `wallets`: Multi-currency wallet balances per user
- `transactions`: User transaction ledger
- `admin_ledger`: Administrator transaction ledger (grouped by region)
- `payment_methods`: PCI-DSS compliant payment method storage
- `external_applications`: OAuth2 client registrations
- `oauth2_tokens`: OAuth2 token management
- `audit_logs`: Comprehensive audit trail

**Key Design Decisions:**
1. **Multi-Currency Support**: Separate wallet rows per currency per user
2. **Dual Ledger System**: User ledger for individual tracking, admin ledger for aggregated reporting
3. **PCI-DSS Compliance**: No raw card storage, only encrypted tokens
4. **Audit Trail**: Complete request/response logging for compliance

### 3. Security Architecture

#### Authentication Methods

1. **JWT for Users**
   - Bearer token in Authorization header
   - Token includes userId and email
   - Configurable expiration (default: 7 days)

2. **OAuth2 for External Apps**
   - Client credentials flow
   - Bearer token authentication
   - Scope-based access control

3. **HMAC for External Apps**
   - Request signing with timestamp
   - Prevents replay attacks (5-minute window)
   - Client ID + HMAC secret verification

#### Encryption

- **At Rest**: AES-256-GCM encryption for sensitive data
- **In Transit**: TLS/HTTPS enforced
- **Password Hashing**: bcrypt with 12 rounds
- **Token Storage**: Encrypted tokens for payment methods

#### Security Middleware

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing control
- **Rate Limiting**: Per-IP request throttling
- **Input Validation**: express-validator for all inputs
- **Audit Logging**: All requests logged with sanitization

## Data Flow

### 1. User Registration Flow

```
Client → POST /api/auth/register
  → UserService.createUser()
    → Hash password (bcrypt)
    → Create user record
    → Create default wallets (INR, GBP, USD)
    → Generate JWT token
  → Return user + token
```

### 2. Wallet Funding Flow

```
Client → POST /api/funding
  → Authenticate (JWT)
  → Validate input
  → PaymentService.processFunding()
    → Create transaction record (pending)
    → Credit wallet balance
    → Update transaction (completed)
    → Create admin ledger entry
    → Simulate bank deposit to admin account
  → Return transaction ID + new balance
```

### 3. External Payment Flow

```
External App → POST /api/external/charge
  → Authenticate (OAuth2/HMAC)
  → Check idempotency key
  → PaymentService.processExternalPayment()
    → Validate user exists
    → Check sufficient balance
    → Lock balance
    → Create transaction record
    → Debit wallet
    → Unlock balance
    → Create admin ledger entry
    → Transfer funds (admin account → merchant account)
  → Return transaction ID + new balance
```

### 4. Transaction Recording

Every transaction creates entries in:
1. **User Ledger** (`transactions` table)
   - User-specific transaction history
   - Includes source, destination, metadata

2. **Administrator Ledger** (`admin_ledger` table)
   - Aggregated view by region/country
   - Includes bank account references
   - Used for reconciliation and reporting

## Scalability Considerations

### Horizontal Scaling

1. **Stateless API**: JWT tokens enable stateless authentication
2. **Database Connection Pooling**: PostgreSQL connection pool (max 20)
3. **Read Replicas**: Can add read replicas for reporting queries
4. **Caching**: Idempotency cache (can be moved to Redis)

### Performance Optimizations

1. **Database Indexes**: Strategic indexes on frequently queried columns
2. **Transaction Batching**: Database transactions for atomic operations
3. **Async Audit Logging**: Non-blocking audit log writes
4. **Connection Pooling**: Efficient database connection management

## Deployment Architecture

### Recommended Cloud Deployment (AWS Example)

```
┌─────────────────────────────────────────────────────────┐
│                    AWS Cloud                             │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         Application Load Balancer                │   │
│  └────────────────────┬─────────────────────────────┘   │
│                       │                                  │
│  ┌────────────────────▼─────────────────────────────┐   │
│  │         ECS / EC2 Auto Scaling Group             │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐      │   │
│  │  │ App Pod  │  │ App Pod  │  │ App Pod  │      │   │
│  │  └──────────┘  └──────────┘  └──────────┘      │   │
│  └────────────────────┬─────────────────────────────┘   │
│                       │                                  │
│  ┌────────────────────▼─────────────────────────────┐   │
│  │         RDS PostgreSQL (Multi-AZ)                 │   │
│  │  • Primary (Write)  • Standby (Read)              │   │
│  └───────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         ElastiCache (Redis) - Optional            │   │
│  │  • Session cache  • Idempotency cache            │   │
│  └───────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │         CloudWatch Logs                          │   │
│  │  • Application logs  • Audit logs                │   │
│  └───────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Environment Configuration

- **Development**: Single instance, local PostgreSQL
- **Staging**: Load balanced, RDS with read replica
- **Production**: Multi-AZ deployment, RDS Multi-AZ, Redis cache

## Regulatory Compliance

### PCI-DSS Compliance

- ✅ No raw card number storage
- ✅ Encrypted token storage only
- ✅ Secure transmission (TLS)
- ✅ Access controls and audit logging

### KYC/AML Placeholders

- `users.kyc_status` field for KYC tracking
- `users.kyc_verified_at` timestamp
- Audit logs for compliance reporting
- Transaction monitoring hooks ready for AML integration

### Data Privacy

- Password hashing (bcrypt)
- Sensitive data encryption
- Audit trail for data access
- GDPR-ready data deletion capabilities

## Future Enhancements

1. **FX Rate Service**: Pluggable exchange rate service for currency conversion
2. **Webhook Support**: Event notifications for external systems
3. **Refund Processing**: Automated refund handling
4. **Multi-Factor Authentication**: 2FA/MFA support
5. **Real-time Notifications**: WebSocket support for transaction updates
6. **Advanced Reporting**: Analytics and reporting dashboard
7. **Payment Gateway Integration**: Direct integration with Stripe, Razorpay, etc.

