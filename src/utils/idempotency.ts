import { query } from '../config/database';

const idempotencyCache = new Map<string, { result: any; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export const checkIdempotency = async (
  idempotencyKey: string
): Promise<any | null> => {
  // Check in-memory cache first
  const cached = idempotencyCache.get(idempotencyKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.result;
  }

  // Check database for transaction with this idempotency key
  const result = await query(
    'SELECT * FROM transactions WHERE metadata->>\'idempotency_key\' = $1 AND status = $2 LIMIT 1',
    [idempotencyKey, 'completed']
  );

  if (result.rows.length > 0) {
    const transaction = result.rows[0];
    idempotencyCache.set(idempotencyKey, {
      result: transaction,
      timestamp: Date.now(),
    });
    return transaction;
  }

  return null;
};

export const storeIdempotency = (
  idempotencyKey: string,
  result: any
): void => {
  idempotencyCache.set(idempotencyKey, {
    result,
    timestamp: Date.now(),
  });
};

