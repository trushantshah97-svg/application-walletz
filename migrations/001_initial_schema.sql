-- WalletZ Database Schema
-- PostgreSQL Database

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone_number VARCHAR(20),
    country_code VARCHAR(3) NOT NULL DEFAULT 'IN',
    region VARCHAR(50) NOT NULL,
    kyc_status VARCHAR(20) DEFAULT 'pending', -- pending, verified, rejected
    kyc_verified_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_region ON users(region);
CREATE INDEX idx_users_country ON users(country_code);

-- Wallets Table (Multi-currency balances)
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(3) NOT NULL, -- INR, GBP, USD
    balance DECIMAL(20, 2) NOT NULL DEFAULT 0.00,
    locked_balance DECIMAL(20, 2) NOT NULL DEFAULT 0.00, -- For pending transactions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, currency)
);

CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_currency ON wallets(currency);

-- Payment Methods Table (PCI-DSS compliant - no raw card storage)
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- bank_account, credit_card, debit_card
    provider VARCHAR(50), -- bank name or card network
    last_four_digits VARCHAR(4), -- Last 4 digits for display
    encrypted_token TEXT, -- Encrypted token/reference (not raw card number)
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP, -- For cards
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payment_methods_user_id ON payment_methods(user_id);

-- Transactions Table (User Ledger)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id VARCHAR(50) UNIQUE NOT NULL, -- External transaction reference
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- credit, debit, refund
    currency VARCHAR(3) NOT NULL,
    amount DECIMAL(20, 2) NOT NULL,
    source VARCHAR(50) NOT NULL, -- bank_account, credit_card, debit_card, external_app
    source_reference VARCHAR(255), -- Payment method ID or external app ID
    destination_reference VARCHAR(255), -- For external payments
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, completed, failed, cancelled
    description TEXT,
    metadata JSONB, -- Additional transaction metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_transaction_id ON transactions(transaction_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_transactions_type ON transactions(type);

-- Administrator Ledger Table
CREATE TABLE admin_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id VARCHAR(50) NOT NULL, -- Links to transactions.transaction_id
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    region VARCHAR(50) NOT NULL,
    country_code VARCHAR(3) NOT NULL,
    type VARCHAR(20) NOT NULL, -- credit, debit, refund
    currency VARCHAR(3) NOT NULL,
    amount DECIMAL(20, 2) NOT NULL,
    source VARCHAR(50) NOT NULL,
    destination VARCHAR(50), -- For external payments
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    admin_bank_account VARCHAR(255), -- Administrator bank account reference
    external_bank_account VARCHAR(255), -- For external payments
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX idx_admin_ledger_user_id ON admin_ledger(user_id);
CREATE INDEX idx_admin_ledger_region ON admin_ledger(region);
CREATE INDEX idx_admin_ledger_country ON admin_ledger(country_code);
CREATE INDEX idx_admin_ledger_transaction_id ON admin_ledger(transaction_id);
CREATE INDEX idx_admin_ledger_status ON admin_ledger(status);
CREATE INDEX idx_admin_ledger_created_at ON admin_ledger(created_at);

-- External Applications Table (OAuth2 clients)
CREATE TABLE external_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    client_id VARCHAR(255) UNIQUE NOT NULL,
    client_secret_hash VARCHAR(255) NOT NULL,
    hmac_secret_hash VARCHAR(255), -- For HMAC signing
    redirect_uris TEXT[], -- OAuth2 redirect URIs
    is_active BOOLEAN DEFAULT true,
    rate_limit_per_minute INTEGER DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_external_apps_client_id ON external_applications(client_id);

-- OAuth2 Tokens Table
CREATE TABLE oauth2_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    external_app_id UUID REFERENCES external_applications(id) ON DELETE CASCADE,
    access_token_hash VARCHAR(255) NOT NULL,
    refresh_token_hash VARCHAR(255),
    expires_at TIMESTAMP NOT NULL,
    scope TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_oauth2_tokens_user_id ON oauth2_tokens(user_id);
CREATE INDEX idx_oauth2_tokens_external_app_id ON oauth2_tokens(external_app_id);

-- Audit Log Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_body JSONB,
    response_status INTEGER,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at BEFORE UPDATE ON payment_methods
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_ledger_updated_at BEFORE UPDATE ON admin_ledger
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_external_applications_updated_at BEFORE UPDATE ON external_applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

