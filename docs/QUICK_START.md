# WalletZ Quick Start Guide

## Prerequisites

**⚠️ IMPORTANT: Complete all prerequisites before proceeding!**

See [PREREQUISITES.md](./PREREQUISITES.md) for detailed installation instructions.

**Quick Checklist:**
- ✅ Node.js 18+ installed (`node --version`)
- ✅ npm installed (`npm --version`)
- ✅ PostgreSQL 14+ installed and running (`psql --version`)
- ✅ Database `walletz` created
- ✅ Database migrations applied

## Installation Steps

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd walletZ

# Install dependencies
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb walletz

# Or using psql
psql -U postgres
CREATE DATABASE walletz;
\q
```

### 3. Run Database Migrations

```bash
# Apply schema
psql -U postgres -d walletz -f migrations/001_initial_schema.sql
```

### 4. Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# At minimum, set:
# - DB_PASSWORD (your PostgreSQL password)
# - JWT_SECRET (generate a strong random string)
# - ENCRYPTION_KEY (32+ character string)
```

**Generate Secrets:**
```bash
# Generate JWT secret (32+ characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate encryption key (32+ characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Build and Start

```bash
# Build TypeScript
npm run build

# Start server
npm start

# Or for development with auto-reload
npm run dev
```

The server will start on `http://localhost:3000` (or your configured PORT).

## Verify Installation

### Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Quick Test Flow

### 1. Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe",
    "countryCode": "US",
    "region": "North America"
  }'
```

Save the `token` from the response.

### 2. Check Wallet Balance

```bash
curl http://localhost:3000/api/wallet \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Fund Wallet

```bash
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "USD",
    "amount": 100.00,
    "source": "credit_card",
    "sourceReference": "card_token_12345"
  }'
```

### 4. View Transactions

```bash
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Development Tips

### Database Queries

```bash
# Connect to database
psql -U postgres -d walletz

# View users
SELECT id, email, region, country_code FROM users;

# View wallets
SELECT user_id, currency, balance FROM wallets;

# View transactions
SELECT transaction_id, type, currency, amount, status FROM transactions LIMIT 10;
```

### Logs

- Application logs: `combined.log`
- Error logs: `error.log`
- Console output in development mode

### Common Issues

#### Database Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check database credentials in `.env`
- Ensure database exists: `psql -l | grep walletz`

#### Port Already in Use
- Change `PORT` in `.env`
- Or kill process using port: `lsof -ti:3000 | xargs kill`

#### TypeScript Compilation Errors
- Run `npm run build` to see detailed errors
- Check `tsconfig.json` configuration

## Next Steps

1. **Read Documentation**:
   - [API Documentation](./API_DOCUMENTATION.md)
   - [Architecture](./ARCHITECTURE.md)
   - [Database Schema](./DATABASE_SCHEMA.md)
   - [Security](./SECURITY.md)

2. **Set Up External Application**:
   - Register external application in database
   - Configure OAuth2 or HMAC authentication
   - Test external payment API

3. **Production Deployment**:
   - Review security checklist in [SECURITY.md](./SECURITY.md)
   - Set up proper secrets management
   - Configure monitoring and alerting
   - Set up backup and disaster recovery

## Support

For issues or questions:
- Check documentation in `docs/` directory
- Review error logs
- Contact: support@walletz.com

