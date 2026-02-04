import { Router, Response } from 'express';
import { PaymentService } from '../services/paymentService';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { validateFunding, validate } from '../middleware/validation';

const router = Router();
const paymentService = new PaymentService();

router.post('/', authenticateJWT, validateFunding, validate, async (req: AuthRequest, res: Response) => {
  try {
    const { currency, amount, source, sourceReference, paymentMethodId } = req.body;

    const result = await paymentService.processFunding(
      req.userId!,
      currency,
      amount,
      source,
      sourceReference,
      paymentMethodId
    );

    res.status(201).json({
      message: 'Funding processed successfully',
      transactionId: result.transactionId,
      status: result.status,
      newBalance: result.newBalance,
      currency,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Funding failed' });
  }
});

export default router;

