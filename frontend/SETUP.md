# Frontend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Open Browser**
   Navigate to `http://localhost:3001`

## Prerequisites

- Node.js 18+ installed
- WalletZ backend running on `http://localhost:3000`
- npm or yarn package manager

## Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3000
```

If not set, it defaults to `http://localhost:3000`

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── context/         # React Context providers
│   ├── pages/           # Page components
│   ├── services/        # API service layer
│   ├── types/           # TypeScript type definitions
│   └── App.tsx          # Main application component
├── public/              # Static assets
└── index.html           # HTML template
```

## Features

### Authentication
- Secure login with JWT tokens
- User registration
- Protected routes
- Automatic token management

### Dashboard
- Multi-currency wallet overview
- Real-time balance display
- Quick stats and metrics
- Quick action buttons

### Wallet Funding
- Support for multiple currencies (INR, GBP, USD)
- Multiple payment methods
- Form validation
- Success/error notifications

### Transactions
- Complete transaction history
- Status indicators
- Pagination support
- Transaction details

## Troubleshooting

### Backend Connection Issues

If you see connection errors:
1. Ensure backend is running on `http://localhost:3000`
2. Check `VITE_API_URL` in `.env` file
3. Verify CORS is enabled in backend

### Build Errors

If build fails:
1. Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
2. Check Node.js version: `node --version` (should be 18+)
3. Clear Vite cache: `rm -rf node_modules/.vite`

### Port Already in Use

If port 3001 is already in use:
- Change port in `vite.config.ts`:
  ```typescript
  server: {
    port: 3002, // Change to available port
  }
  ```

## Production Build

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Preview the build:**
   ```bash
   npm run preview
   ```

3. **Deploy:**
   The `dist/` folder contains the production build ready for deployment.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Support

For issues or questions:
- Check [frontend/README.md](./README.md)
- Review backend API documentation
- Contact: support@walletz.com

