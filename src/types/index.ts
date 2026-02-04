export type Currency = 'INR' | 'GBP' | 'USD';

export type TransactionType = 'credit' | 'debit' | 'refund';

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export type PaymentSource = 'bank_account' | 'credit_card' | 'debit_card' | 'external_app';

export type PaymentMethodType = 'bank_account' | 'credit_card' | 'debit_card';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  country_code: string;
  region: string;
  kyc_status: 'pending' | 'verified' | 'rejected';
  kyc_verified_at?: Date;
  is_active: boolean;
  role?: string;
  is_admin?: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Wallet {
  id: string;
  user_id: string;
  currency: Currency;
  balance: number;
  locked_balance: number;
  created_at: Date;
  updated_at: Date;
}

export interface Transaction {
  id: string;
  transaction_id: string;
  user_id: string;
  wallet_id: string;
  type: TransactionType;
  currency: Currency;
  amount: number;
  source: PaymentSource;
  source_reference?: string;
  destination_reference?: string;
  status: TransactionStatus;
  description?: string;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface AdminLedgerEntry {
  id: string;
  transaction_id: string;
  user_id: string;
  region: string;
  country_code: string;
  type: TransactionType;
  currency: Currency;
  amount: number;
  source: PaymentSource;
  destination?: string;
  status: TransactionStatus;
  admin_bank_account?: string;
  external_bank_account?: string;
  description?: string;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface PaymentMethod {
  id: string;
  user_id: string;
  type: PaymentMethodType;
  provider?: string;
  last_four_digits?: string;
  encrypted_token?: string;
  is_default: boolean;
  is_active: boolean;
  expires_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ExternalApplication {
  id: string;
  name: string;
  client_id: string;
  client_secret_hash: string;
  hmac_secret_hash?: string;
  redirect_uris?: string[];
  is_active: boolean;
  rate_limit_per_minute: number;
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  type?: 'user' | 'external_app';
  externalAppId?: string;
}

