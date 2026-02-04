# WalletZ Frontend

Modern React frontend application for WalletZ digital wallet platform.

## Features

- 🔐 User authentication (Register, Login, Logout)
- 💰 Multi-currency wallet dashboard
- 💳 Wallet funding interface
- 📊 Transaction history view
- 🎨 Beautiful, responsive UI with Tailwind CSS
- ⚡ Fast and modern with Vite + React

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API communication
- **React Hot Toast** for notifications
- **Lucide React** for icons

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- WalletZ backend running on `http://localhost:3000`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3001`

### Build for Production

```bash
# Build the application
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3000
```

If not set, it defaults to `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable components
│   │   ├── Layout.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/         # React Context
│   │   └── AuthContext.tsx
│   ├── pages/           # Page components
│   │   ├── Dashboard.tsx
│   │   ├── FundWallet.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Transactions.tsx
│   ├── services/        # API services
│   │   └── api.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Features Overview

### Authentication
- User registration with validation
- Secure login with JWT tokens
- Protected routes
- Automatic token refresh handling

### Dashboard
- Overview of all wallet balances
- Quick stats (total balance, active wallets)
- Currency-specific wallet cards
- Quick action buttons

### Fund Wallet
- Multi-currency support (INR, GBP, USD)
- Multiple payment methods (Credit Card, Debit Card, Bank Account)
- Real-time balance updates
- Form validation

### Transactions
- Complete transaction history
- Filter by status (completed, pending, failed)
- Pagination support
- Transaction details view

## API Integration

The frontend communicates with the WalletZ backend API:

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/wallet` - Get all wallets
- `GET /api/wallet/:currency` - Get specific wallet
- `POST /api/funding` - Fund wallet
- `GET /api/transactions` - Get transaction history
- `GET /api/transactions/:id` - Get specific transaction

## Development Tips

1. **Hot Module Replacement**: Changes are reflected instantly
2. **TypeScript**: Full type safety for API responses
3. **Error Handling**: Toast notifications for user feedback
4. **Responsive Design**: Works on mobile, tablet, and desktop

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

ISC

