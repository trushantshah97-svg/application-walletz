# WalletZ - Digital Wallet Application

## Project Summary

WalletZ is a secure, scalable digital wallet application designed for fintech use cases. It supports multi-currency operations, external payment API integration, and comprehensive transaction ledger management.

## Key Features

✅ **User Account Management**
- Secure registration and authentication
- JWT-based session handling
- Password hashing with bcrypt
- KYC status tracking

✅ **Multi-Currency Wallets**
- Support for INR, GBP, USD
- Separate balance per currency per user
- Locked balance management for pending transactions

✅ **Wallet Funding**
- Bank account transfers
- Credit card payments
- Debit card payments
- Automatic ledger recording

✅ **External Payment API**
- RESTful API for external applications
- OAuth2 and HMAC authentication
- Idempotent request handling
- Rate limiting

✅ **Dual Ledger System**
- User ledger (individual transaction history)
- Administrator ledger (aggregated by region/country)
- Complete audit trail

✅ **Security Features**
- PCI-DSS compliant (no raw card storage)
- Encryption at rest and in transit
- Rate limiting
- Comprehensive audit logging
- Input validation and sanitization

## Project Structure

```
walletZ/
├── src/
│   ├── config/          # Database, logger configuration
│   ├── middleware/      # Auth, audit, validation middleware
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions (JWT, encryption, etc.)
│   └── index.ts         # Application entry point
├── migrations/           # Database schema migrations
├── docs/                # Comprehensive documentation
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   ├── SECURITY.md
│   ├── QUICK_START.md
│   ├── SAMPLE_REQUESTS.md
│   └── TRANSACTION_FLOWS.md
├── package.json
├── tsconfig.json
└── README.md
```

## Technology Stack

- **Backend**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT, OAuth2, HMAC
- **Security**: Helmet, CORS, bcrypt, AES-256-GCM encryption
- **Validation**: express-validator
- **Logging**: Winston

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Database**
   ```bash
   createdb walletz
   psql -U postgres -d walletz -f migrations/001_initial_schema.sql
   ```

3. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start Server**
   ```bash
   npm run dev
   ```

See [docs/QUICK_START.md](./docs/QUICK_START.md) for detailed setup instructions.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Wallet
- `GET /api/wallet` - Get all wallets
- `GET /api/wallet/:currency` - Get wallet by currency

### Funding
- `POST /api/funding` - Fund wallet

### Transactions
- `GET /api/transactions` - Get transaction history
- `GET /api/transactions/:transactionId` - Get specific transaction

### External API
- `POST /api/external/charge` - Charge user (external applications)

See [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for complete API reference.

## Database Schema

### Core Tables
- `users` - User accounts
- `wallets` - Multi-currency wallet balances
- `transactions` - User transaction ledger
- `admin_ledger` - Administrator transaction ledger
- `payment_methods` - PCI-DSS compliant payment methods
- `external_applications` - OAuth2 client registrations
- `audit_logs` - Comprehensive audit trail

See [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) for detailed schema.

## Security

- ✅ JWT authentication
- ✅ OAuth2 for external apps
- ✅ HMAC request signing
- ✅ Password hashing (bcrypt)
- ✅ Encryption at rest (AES-256-GCM)
- ✅ TLS/HTTPS enforcement
- ✅ Rate limiting
- ✅ Input validation
- ✅ Audit logging
- ✅ PCI-DSS compliance

See [docs/SECURITY.md](./docs/SECURITY.md) for security details.

## Architecture

The application follows a layered architecture:

1. **Presentation Layer**: Express routes and middleware
2. **Business Logic Layer**: Services (UserService, WalletService, PaymentService, TransactionService)
3. **Data Access Layer**: PostgreSQL database with connection pooling
4. **Security Layer**: Authentication, encryption, audit logging

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for detailed architecture.

## Documentation

All documentation is available in the `docs/` directory:

- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - System architecture and design
- **[API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)** - Complete API reference
- **[DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md)** - Database schema details
- **[SECURITY.md](./docs/SECURITY.md)** - Security considerations
- **[QUICK_START.md](./docs/QUICK_START.md)** - Setup and installation guide
- **[SAMPLE_REQUESTS.md](./docs/SAMPLE_REQUESTS.md)** - Sample API requests
- **[TRANSACTION_FLOWS.md](./docs/TRANSACTION_FLOWS.md)** - Transaction flow diagrams

## Sample Transaction Flow

1. **User Registration**
   - User creates account → Wallets created (INR, GBP, USD)

2. **Wallet Funding**
   - User funds wallet → Balance credited → Transaction recorded in both ledgers

3. **External Payment**
   - External app charges user → Balance debited → Funds transferred to merchant

See [docs/TRANSACTION_FLOWS.md](./docs/TRANSACTION_FLOWS.md) for detailed flows.

## Testing

Sample requests are provided in [docs/SAMPLE_REQUESTS.md](./docs/SAMPLE_REQUESTS.md).

Example:
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "SecurePass123"}'

# Fund wallet
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"currency": "USD", "amount": 100.00, "source": "credit_card", "sourceReference": "card_123"}'
```

## Deployment

### Recommended Cloud Setup (AWS)

- **Application**: ECS/EC2 with Auto Scaling
- **Database**: RDS PostgreSQL (Multi-AZ)
- **Load Balancer**: Application Load Balancer
- **Cache**: ElastiCache Redis (optional)
- **Monitoring**: CloudWatch Logs

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for deployment architecture.

## Future Enhancements

- [ ] FX Rate Service integration for currency conversion
- [ ] Webhook support for event notifications
- [ ] Refund processing
- [ ] Multi-factor authentication (2FA/MFA)
- [ ] Real-time notifications (WebSocket)
- [ ] Advanced reporting and analytics
- [ ] Payment gateway integration (Stripe, Razorpay)

## Compliance

- **PCI-DSS**: No raw card storage, encrypted tokens only
- **KYC/AML**: Status tracking and audit trail ready
- **GDPR**: Data deletion capabilities
- **Audit Trail**: Complete request/response logging

## License

ISC

## Support

For questions or issues:
- Review documentation in `docs/` directory
- Check sample requests in `docs/SAMPLE_REQUESTS.md`
- Contact: support@walletz.com

---

**Built with ❤️ for secure fintech applications**

