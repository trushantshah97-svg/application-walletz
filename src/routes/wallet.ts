import { Router, Response } from 'express';
import { WalletService } from '../services/walletService';
import { authenticateJWT, AuthRequest } from '../middleware/auth';
import { validateCurrency, validate } from '../middleware/validation';
import { param } from 'express-validator';

const router = Router();
const walletService = new WalletService();

router.get('/', authenticateJWT, async (req: AuthRequest, res: Response) => {
  try {
    const wallets = await walletService.getAllWallets(req.userId!);
    res.json({
      wallets: wallets.map((w) => ({
        currency: w.currency,
        balance: parseFloat(w.balance.toString()),
        lockedBalance: parseFloat(w.locked_balance.toString()),
        availableBalance:
          parseFloat(w.balance.toString()) - parseFloat(w.locked_balance.toString()),
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch wallets' });
  }
});

router.get(
  '/:currency',
  authenticateJWT,
  validateCurrency,
  validate,
  async (req: AuthRequest, res: Response) => {
    try {
      const { currency } = req.params;
      const wallet = await walletService.getWallet(req.userId!, currency as any);

      if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
      }

      res.json({
        currency: wallet.currency,
        balance: parseFloat(wallet.balance.toString()),
        lockedBalance: parseFloat(wallet.locked_balance.toString()),
        availableBalance:
          parseFloat(wallet.balance.toString()) - parseFloat(wallet.locked_balance.toString()),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch wallet' });
    }
  }
);

export default router;

