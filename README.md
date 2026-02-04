# WalletZ - Digital Wallet Application

A secure, scalable digital wallet application with multi-currency support, external payment API integration, and comprehensive ledger management.

## Features

- **User Account Management**: Secure authentication with JWT/OAuth2
- **Wallet Funding**: Support for bank transfers, credit/debit cards
- **Multi-Currency**: INR, GBP, USD support with currency-specific balances
- **External Payment API**: RESTful API for external applications to charge users
- **Dual Ledger System**: User and Administrator ledgers with comprehensive transaction tracking
- **Security**: PCI-DSS principles, encryption at rest and in transit, rate limiting

## Tech Stack

- **Backend**: Node.js with TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT, OAuth2, HMAC
- **Security**: Helmet, CORS, Rate Limiting, Bcrypt

## Getting Started

### Quick Start

**🚀 Ready to run?** See [RUN_PROJECT.md](./RUN_PROJECT.md) for step-by-step instructions to run the project and access the frontend.

### Prerequisites

**⚠️ IMPORTANT: Complete all prerequisites before setup!**

See [PREREQUISITES.md](./docs/PREREQUISITES.md) for detailed installation instructions.

**Quick Checklist:**
- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed and running
- ✅ Database `walletz` created
- ✅ npm or yarn package manager

### Backend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Set up the database:
   ```bash
   # Create database
   createdb walletz

   # Run migrations
   psql -U postgres -d walletz -f migrations/001_initial_schema.sql
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:3000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3001`

See [frontend/README.md](./frontend/README.md) for detailed frontend documentation.

## Frontend Application

A modern React frontend application is included in the `frontend/` directory. It provides:

- User registration and login
- Wallet dashboard with multi-currency balances
- Wallet funding interface
- Transaction history view
- Beautiful, responsive UI

See [frontend/README.md](./frontend/README.md) for frontend setup and usage.

## API Documentation

See [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) for detailed API endpoints and examples.

## Architecture

See [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system architecture and design decisions.

## License

ISC

