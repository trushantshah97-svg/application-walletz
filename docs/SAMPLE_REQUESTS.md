# WalletZ Sample Requests

This document provides sample cURL commands and request/response examples for testing the WalletZ API.

## Prerequisites

- Server running on `http://localhost:3000`
- Replace `YOUR_TOKEN` with actual JWT token from registration/login
- Replace `YOUR_OAUTH_TOKEN` with OAuth2 token for external API

---

## Authentication

### Register User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1234567890",
    "countryCode": "US",
    "region": "North America"
  }'
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "region": "North America",
    "countryCode": "US"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123"
  }'
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "region": "North America",
    "countryCode": "US"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## Wallet Operations

### Get All Wallets

```bash
curl http://localhost:3000/api/wallet \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "wallets": [
    {
      "currency": "INR",
      "balance": 0.00,
      "lockedBalance": 0.00,
      "availableBalance": 0.00
    },
    {
      "currency": "GBP",
      "balance": 0.00,
      "lockedBalance": 0.00,
      "availableBalance": 0.00
    },
    {
      "currency": "USD",
      "balance": 0.00,
      "lockedBalance": 0.00,
      "availableBalance": 0.00
    }
  ]
}
```

### Get Specific Currency Wallet

```bash
curl http://localhost:3000/api/wallet/USD \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "currency": "USD",
  "balance": 0.00,
  "lockedBalance": 0.00,
  "availableBalance": 0.00
}
```

---

## Funding Operations

### Fund Wallet with Credit Card

```bash
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "USD",
    "amount": 100.00,
    "source": "credit_card",
    "sourceReference": "card_token_abc123",
    "paymentMethodId": null
  }'
```

**Response:**
```json
{
  "message": "Funding processed successfully",
  "transactionId": "TXN-1705312345678-ABC12345",
  "status": "completed",
  "newBalance": 100.00,
  "currency": "USD"
}
```

### Fund Wallet with Bank Account

```bash
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "GBP",
    "amount": 50.00,
    "source": "bank_account",
    "sourceReference": "bank_transfer_ref_xyz789"
  }'
```

**Response:**
```json
{
  "message": "Funding processed successfully",
  "transactionId": "TXN-1705312345679-DEF67890",
  "status": "completed",
  "newBalance": 50.00,
  "currency": "GBP"
}
```

### Fund Wallet with Debit Card

```bash
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "INR",
    "amount": 5000.00,
    "source": "debit_card",
    "sourceReference": "debit_card_token_123"
  }'
```

**Response:**
```json
{
  "message": "Funding processed successfully",
  "transactionId": "TXN-1705312345680-GHI90123",
  "status": "completed",
  "newBalance": 5000.00,
  "currency": "INR"
}
```

---

## Transaction History

### Get All Transactions

```bash
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "transactions": [
    {
      "transactionId": "TXN-1705312345678-ABC12345",
      "type": "credit",
      "currency": "USD",
      "amount": 100.00,
      "source": "credit_card",
      "status": "completed",
      "description": "Funding from credit_card",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "completedAt": "2024-01-15T10:30:01.000Z"
    },
    {
      "transactionId": "TXN-1705312345679-DEF67890",
      "type": "credit",
      "currency": "GBP",
      "amount": 50.00,
      "source": "bank_account",
      "status": "completed",
      "description": "Funding from bank_account",
      "createdAt": "2024-01-15T10:31:00.000Z",
      "completedAt": "2024-01-15T10:31:01.000Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "count": 2
  }
}
```

### Get Transactions with Pagination

```bash
curl "http://localhost:3000/api/transactions?limit=10&offset=0" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Specific Transaction

```bash
curl http://localhost:3000/api/transactions/TXN-1705312345678-ABC12345 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "transactionId": "TXN-1705312345678-ABC12345",
  "type": "credit",
  "currency": "USD",
  "amount": 100.00,
  "source": "credit_card",
  "status": "completed",
  "description": "Funding from credit_card",
  "metadata": {
    "payment_method_id": null
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:01.000Z",
  "completedAt": "2024-01-15T10:30:01.000Z"
}
```

---

## External Payment API

### Charge User (OAuth2 Bearer Token)

```bash
curl -X POST http://localhost:3000/api/external/charge \
  -H "Authorization: Bearer YOUR_OAUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "currency": "USD",
    "amount": 25.00,
    "merchantBankAccount": "MERCHANT_ACC_12345",
    "idempotencyKey": "550e8400-e29b-41d4-a716-446655440001"
  }'
```

**Response:**
```json
{
  "transactionId": "TXN-1705312345681-JKL45678",
  "status": "completed",
  "newBalance": 75.00,
  "currency": "USD",
  "message": "Payment processed successfully"
}
```

### Charge User (HMAC Signature)

```bash
curl -X POST http://localhost:3000/api/external/charge \
  -H "X-Client-Id: your_client_id" \
  -H "X-Timestamp: 1705312345678" \
  -H "X-Signature: hmac_signature_here" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "currency": "USD",
    "amount": 10.00,
    "merchantBankAccount": "MERCHANT_ACC_67890"
  }'
```

**Response:**
```json
{
  "transactionId": "TXN-1705312345682-MNO78901",
  "status": "completed",
  "newBalance": 65.00,
  "currency": "USD",
  "message": "Payment processed successfully"
}
```

### Idempotent Request (Duplicate)

```bash
# First request
curl -X POST http://localhost:3000/api/external/charge \
  -H "Authorization: Bearer YOUR_OAUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "currency": "USD",
    "amount": 15.00,
    "merchantBankAccount": "MERCHANT_ACC_11111",
    "idempotencyKey": "550e8400-e29b-41d4-a716-446655440002"
  }'

# Duplicate request with same idempotency key
curl -X POST http://localhost:3000/api/external/charge \
  -H "Authorization: Bearer YOUR_OAUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "currency": "USD",
    "amount": 15.00,
    "merchantBankAccount": "MERCHANT_ACC_11111",
    "idempotencyKey": "550e8400-e29b-41d4-a716-446655440002"
  }'
```

**Response (Second Request):**
```json
{
  "transactionId": "TXN-1705312345683-PQR23456",
  "status": "completed",
  "newBalance": 50.00,
  "message": "Idempotent request - returning existing transaction"
}
```

---

## Error Examples

### Invalid Authentication

```bash
curl http://localhost:3000/api/wallet \
  -H "Authorization: Bearer invalid_token"
```

**Response (401):**
```json
{
  "error": "Invalid or expired token"
}
```

### Insufficient Balance

```bash
curl -X POST http://localhost:3000/api/external/charge \
  -H "Authorization: Bearer YOUR_OAUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "currency": "USD",
    "amount": 1000.00,
    "merchantBankAccount": "MERCHANT_ACC_99999"
  }'
```

**Response (400):**
```json
{
  "error": "Insufficient balance. Available: 50, Required: 1000",
  "status": "failed"
}
```

### Validation Error

```bash
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "EUR",
    "amount": -10.00
  }'
```

**Response (400):**
```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "currency",
      "location": "body"
    },
    {
      "msg": "Invalid value",
      "param": "amount",
      "location": "body"
    }
  ]
}
```

### Rate Limit Exceeded

After making 100+ requests in 15 minutes:

**Response (429):**
```json
{
  "error": "Too many requests from this IP, please try again later."
}
```

---

## Complete User Journey Example

```bash
# 1. Register
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123",
    "countryCode": "US",
    "region": "North America"
  }' | jq -r '.token')

# 2. Check initial balance
curl http://localhost:3000/api/wallet/USD \
  -H "Authorization: Bearer $TOKEN"

# 3. Fund wallet
curl -X POST http://localhost:3000/api/funding \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currency": "USD",
    "amount": 100.00,
    "source": "credit_card",
    "sourceReference": "card_123"
  }'

# 4. Check updated balance
curl http://localhost:3000/api/wallet/USD \
  -H "Authorization: Bearer $TOKEN"

# 5. View transactions
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer $TOKEN"
```

---

## Using Postman

### Import Collection

1. Create a new collection in Postman
2. Add environment variables:
   - `base_url`: `http://localhost:3000`
   - `token`: (set after login)
   - `oauth_token`: (for external API)

### Environment Variables

```json
{
  "base_url": "http://localhost:3000",
  "token": "",
  "oauth_token": "",
  "user_id": ""
}
```

### Pre-request Scripts

For authenticated requests, add to Pre-request Script:
```javascript
pm.request.headers.add({
  key: 'Authorization',
  value: 'Bearer ' + pm.environment.get('token')
});
```

---

## Testing Tips

1. **Use jq for JSON formatting**:
   ```bash
   curl ... | jq
   ```

2. **Save token to variable**:
   ```bash
   TOKEN=$(curl -s ... | jq -r '.token')
   ```

3. **Test idempotency**:
   - Make same request twice with same idempotency key
   - Verify same transaction ID returned

4. **Test error cases**:
   - Invalid tokens
   - Insufficient balance
   - Invalid currencies
   - Missing required fields

5. **Monitor logs**:
   - Check `combined.log` for application logs
   - Check `error.log` for errors
   - Check database audit_logs table

