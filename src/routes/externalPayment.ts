import { Router, Response } from 'express';
import { PaymentService } from '../services/paymentService';
import { authenticateExternalApp, AuthRequest } from '../middleware/auth';
import { validateExternalPayment, validate } from '../middleware/validation';
import { checkIdempotency, storeIdempotency } from '../utils/idempotency';
import logger from '../config/logger';

const router = Router();
const paymentService = new PaymentService();

router.post('/charge', authenticateExternalApp, validateExternalPayment, validate, async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { userId, currency, amount, merchantBankAccount, idempotencyKey } = req.body;

    // Check idempotency
    if (idempotencyKey) {
      const existingTransaction = await checkIdempotency(idempotencyKey);
      if (existingTransaction) {
        const balance = await paymentService.getWalletBalance(userId, currency);
        return res.json({
          transactionId: existingTransaction.transaction_id,
          status: 'completed',
          newBalance: balance,
          message: 'Idempotent request - returning existing transaction',
        });
      }
    }

    const result = await paymentService.processExternalPayment(
      userId,
      currency,
      amount,
      req.userId!, // external app ID
      merchantBankAccount,
      idempotencyKey
    );

    // Store for idempotency
    if (idempotencyKey) {
      storeIdempotency(idempotencyKey, {
        transaction_id: result.transactionId,
        status: result.status,
      });
    }

    res.status(201).json({
      transactionId: result.transactionId,
      status: result.status,
      newBalance: result.newBalance,
      currency,
      message: 'Payment processed successfully',
    });
  } catch (error: any) {
    logger.error('External payment error', { error, body: req.body });
    res.status(400).json({
      error: error.message || 'Payment processing failed',
      status: 'failed',
    });
  }
});

export default router;

