import { Router, Response } from 'express';
import { TransactionService } from '../services/transactionService';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { query } from 'express-validator';

const router = Router();
const transactionService = new TransactionService();

router.get('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const transactions = await transactionService.getUserTransactions(
      req.userId!,
      limit,
      offset
    );

    res.json({
      transactions: transactions.map((t) => ({
        transactionId: t.transaction_id,
        type: t.type,
        currency: t.currency,
        amount: parseFloat(t.amount.toString()),
        source: t.source,
        status: t.status,
        description: t.description,
        createdAt: t.created_at,
        completedAt: t.completed_at,
      })),
      pagination: {
        limit,
        offset,
        count: transactions.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch transactions' });
  }
});

router.get('/:transactionId', authenticateJWT, async (req: AuthRequest, res: Response) => {
  try {
    const { transactionId } = req.params;
    const transaction = await transactionService.getTransaction(transactionId);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (transaction.user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      transactionId: transaction.transaction_id,
      type: transaction.type,
      currency: transaction.currency,
      amount: parseFloat(transaction.amount.toString()),
      source: transaction.source,
      status: transaction.status,
      description: transaction.description,
      metadata: transaction.metadata,
      createdAt: transaction.created_at,
      updatedAt: transaction.updated_at,
      completedAt: transaction.completed_at,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch transaction' });
  }
});

export default router;

