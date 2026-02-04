export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  region: string;
  countryCode: string;
  role?: string;
  isAdmin?: boolean;
}

export interface Wallet {
  currency: 'INR' | 'GBP' | 'USD';
  balance: number;
  lockedBalance: number;
  availableBalance: number;
}

export interface Transaction {
  transactionId: string;
  type: 'credit' | 'debit' | 'refund';
  currency: 'INR' | 'GBP' | 'USD';
  amount: number;
  source: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  description?: string;
  createdAt: string;
  completedAt?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface FundingRequest {
  currency: 'INR' | 'GBP' | 'USD';
  amount: number;
  source: 'bank_account' | 'credit_card' | 'debit_card';
  sourceReference: string;
  paymentMethodId?: string;
}

export interface FundingResponse {
  message: string;
  transactionId: string;
  status: string;
  newBalance: number;
  currency: 'INR' | 'GBP' | 'USD';
}

