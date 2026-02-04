# Fix Idempotency Key Validation Error

## The Problem

```
Error: {"errors":[{"type":"field","value":"charge-...","msg":"Invalid value","path":"idempotencyKey"}]}
```

The validation was expecting a UUID format for `idempotencyKey`, but the script generates a different format.

## Solution

I've already fixed the validation in `src/middleware/validation.ts` to accept any string format for `idempotencyKey`.

**You need to restart the backend server** for the changes to take effect:

1. **Stop backend server** (in the terminal where it's running):
   - Press `Ctrl + C`

2. **Restart backend server**:
   ```powershell
   # In project root
   npm run dev
   ```

3. **Try the charge again**:
   ```powershell
   # In external-app directory
   node quick-charge.js
   ```

## Alternative: Use UUID Format

If you prefer, you can also update `quick-charge.js` to generate a UUID:

```javascript
import { randomUUID } from 'crypto';

const idempotencyKey = randomUUID();
```

But the current format should work fine after restarting the backend.

## Quick Fix Steps

```powershell
# 1. Stop backend (Ctrl + C in backend terminal)

# 2. Restart backend
cd C:\Users\jaimins\localprojects\walletZ
npm run dev

# 3. In another terminal, run charge
cd external-app
node quick-charge.js
```

The validation fix is already in place - just restart the backend!

