# WalletZ API Documentation

## Base URL

```
Development: http://localhost:3000
Production: https://api.walletz.com
```

## Authentication

### User Authentication (JWT)

Include the JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

### External Application Authentication

Two methods supported:

1. **OAuth2 Bearer Token**
   ```
   Authorization: Bearer <oauth2_access_token>
   ```

2. **HMAC Signature**
   ```
   X-Client-Id: <client_id>
   X-Timestamp: <unix_timestamp_ms>
   X-Signature: <hmac_signature>
   ```

## API Endpoints

### Authentication Endpoints

#### Register User

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "countryCode": "US",
  "region": "North America"
}
```

**Response (201):**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "region": "North America",
    "countryCode": "US"
  },
  "token": "jwt_token_here"
}
```

**Validation Rules:**
- Email: Valid email format
- Password: Minimum 8 characters, must contain uppercase, lowercase, and number
- Country Code: 2-3 character ISO code
- Region: String

---

#### Login

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "region": "North America",
    "countryCode": "US"
  },
  "token": "jwt_token_here"
}
```

**Error Responses:**
- `401`: Invalid email or password

---

### Wallet Endpoints

#### Get All Wallets

```http
GET /api/wallet
Authorization: Bearer <jwt_token>
```

**Response (200):**
```json
{
  "wallets": [
    {
      "currency": "INR",
      "balance": 1000.50,
      "lockedBalance": 0.00,
      "availableBalance": 1000.50
    },
    {
      "currency": "GBP",
      "balance": 500.25,
      "lockedBalance": 0.00,
      "availableBalance": 500.25
    },
    {
      "currency": "USD",
      "balance": 250.75,
      "lockedBalance": 0.00,
      "availableBalance": 250.75
    }
  ]
}
```

---

#### Get Wallet by Currency

```http
GET /api/wallet/:currency
Authorization: Bearer <jwt_token>
```

**Path Parameters:**
- `currency`: One of `INR`, `GBP`, `USD`

**Response (200):**
```json
{
  "currency": "USD",
  "balance": 250.75,
  "lockedBalance": 0.00,
  "availableBalance": 250.75
}
```

**Error Responses:**
- `404`: Wallet not found

---

### Funding Endpoints

#### Fund Wallet

```http
POST /api/funding
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "currency": "USD",
  "amount": 100.00,
  "source": "credit_card",
  "sourceReference": "card_token_12345",
  "paymentMethodId": "uuid-optional"
}
```

**Request Fields:**
- `currency`: One of `INR`, `GBP`, `USD` (required)
- `amount`: Positive number, minimum 0.01 (required)
- `source`: One of `bank_account`, `credit_card`, `debit_card` (required)
- `sourceReference`: Payment method reference/token (required)
- `paymentMethodId`: Optional UUID of saved payment method

**Response (201):**
```json
{
  "message": "Funding processed successfully",
  "transactionId": "TXN-1234567890-ABC12345",
  "status": "completed",
  "newBalance": 350.75,
  "currency": "USD"
}
```

**Error Responses:**
- `400`: Invalid input or funding failed
- `401`: Unauthorized

**Transaction Flow:**
1. Validates amount and currency
2. Creates pending transaction
3. Credits wallet balance
4. Records in user ledger
5. Records in admin ledger
6. Simulates deposit to admin bank account
7. Returns transaction details

---

### Transaction Endpoints

#### Get User Transactions

```http
GET /api/transactions
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `limit`: Number of results (default: 50, max: 100)
- `offset`: Pagination offset (default: 0)

**Response (200):**
```json
{
  "transactions": [
    {
      "transactionId": "TXN-1234567890-ABC12345",
      "type": "credit",
      "currency": "USD",
      "amount": 100.00,
      "source": "credit_card",
      "status": "completed",
      "description": "Funding from credit_card",
      "createdAt": "2024-01-15T10:30:00Z",
      "completedAt": "2024-01-15T10:30:01Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "count": 1
  }
}
```

---

#### Get Transaction by ID

```http
GET /api/transactions/:transactionId
Authorization: Bearer <jwt_token>
```

**Path Parameters:**
- `transactionId`: Transaction ID

**Response (200):**
```json
{
  "transactionId": "TXN-1234567890-ABC12345",
  "type": "credit",
  "currency": "USD",
  "amount": 100.00,
  "source": "credit_card",
  "status": "completed",
  "description": "Funding from credit_card",
  "metadata": {
    "payment_method_id": "uuid"
  },
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:01Z",
  "completedAt": "2024-01-15T10:30:01Z"
}
```

**Error Responses:**
- `403`: Access denied (transaction belongs to another user)
- `404`: Transaction not found

---

### External Payment API

#### Charge User (External Application)

```http
POST /api/external/charge
Authorization: Bearer <oauth2_token>
# OR
X-Client-Id: <client_id>
X-Timestamp: <timestamp>
X-Signature: <hmac_signature>
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "currency": "USD",
  "amount": 50.00,
  "merchantBankAccount": "MERCHANT_ACC_12345",
  "idempotencyKey": "uuid-optional"
}
```

**Request Fields:**
- `userId`: UUID of the user to charge (required)
- `currency`: One of `INR`, `GBP`, `USD` (required)
- `amount`: Positive number, minimum 0.01 (required)
- `merchantBankAccount`: Merchant bank account identifier (required)
- `idempotencyKey`: Optional UUID for idempotent requests

**Response (201):**
```json
{
  "transactionId": "TXN-1234567890-XYZ67890",
  "status": "completed",
  "newBalance": 200.75,
  "currency": "USD",
  "message": "Payment processed successfully"
}
```

**Idempotent Request Response (200):**
If the same `idempotencyKey` is used, returns the original transaction:
```json
{
  "transactionId": "TXN-1234567890-XYZ67890",
  "status": "completed",
  "newBalance": 200.75,
  "message": "Idempotent request - returning existing transaction"
}
```

**Error Responses:**
- `400`: Invalid input, insufficient balance, or payment failed
- `401`: Authentication failed
- `404`: User not found

**Transaction Flow:**
1. Authenticates external application
2. Validates user exists
3. Checks idempotency key (if provided)
4. Validates sufficient wallet balance
5. Locks balance
6. Debits wallet
7. Creates transaction record
8. Records in user ledger
9. Records in admin ledger
10. Transfers funds from admin account to merchant account
11. Returns transaction details

**Rate Limiting:**
- Default: 100 requests per 15 minutes per IP
- Configurable per external application

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message description"
}
```

**HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors, insufficient balance, etc.)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (access denied)
- `404`: Not Found
- `409`: Conflict (e.g., user already exists)
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

**Validation Error Response:**
```json
{
  "errors": [
    {
      "msg": "Invalid value",
      "param": "email",
      "location": "body"
    }
  ]
}
```

---

## Sample Transaction Flows

### Complete User Journey

1. **Register**
   ```bash
   POST /api/auth/register
   → Receive JWT token
   ```

2. **Check Wallet Balance**
   ```bash
   GET /api/wallet/USD
   → View USD balance
   ```

3. **Fund Wallet**
   ```bash
   POST /api/funding
   {
     "currency": "USD",
     "amount": 100.00,
     "source": "credit_card",
     "sourceReference": "card_token_123"
   }
   → Wallet credited, transaction recorded
   ```

4. **View Transactions**
   ```bash
   GET /api/transactions
   → See transaction history
   ```

### External Application Payment Flow

1. **Authenticate** (OAuth2 or HMAC)
2. **Charge User**
   ```bash
   POST /api/external/charge
   {
     "userId": "user-uuid",
     "currency": "USD",
     "amount": 50.00,
     "merchantBankAccount": "MERCHANT_ACC_123",
     "idempotencyKey": "unique-key-123"
   }
   → User debited, funds transferred to merchant
   ```

---

## Security Considerations

### Best Practices

1. **Always use HTTPS** in production
2. **Store tokens securely** (never in localStorage for web apps)
3. **Implement token refresh** for long-lived sessions
4. **Use idempotency keys** for external payments
5. **Validate all inputs** on client and server
6. **Monitor audit logs** for suspicious activity

### Rate Limiting

- Default: 100 requests per 15 minutes per IP
- External API: Configurable per application
- Exceeded limit returns `429 Too Many Requests`

### Idempotency

- Use `idempotencyKey` for external payment requests
- Same key returns same transaction (prevents duplicate charges)
- Keys are valid for 24 hours

---

## Webhooks (Future)

Webhook notifications will be available for:
- Transaction completed
- Transaction failed
- Wallet balance threshold reached
- KYC status updated

---

## Support

For API support, contact: api-support@walletz.com

