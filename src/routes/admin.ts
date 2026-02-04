import { Router, Response } from 'express';
import { TransactionService } from '../services/transactionService';
import { requireAdmin } from '../middleware/adminAuth';
import { AuthRequest } from '../middleware/auth';
import { query } from '../config/database';
import logger from '../config/logger';

const router = Router();
const transactionService = new TransactionService();

// Get all transactions (admin view)
router.get('/transactions', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;
    const region = req.query.region as string;
    const status = req.query.status as string;
    const currency = req.query.currency as string;

    let queryText = 'SELECT * FROM admin_ledger WHERE 1=1';
    const params: any[] = [];
    let paramCount = 0;

    if (region) {
      paramCount++;
      queryText += ` AND region = $${paramCount}`;
      params.push(region);
    }

    if (status) {
      paramCount++;
      queryText += ` AND status = $${paramCount}`;
      params.push(status);
    }

    if (currency) {
      paramCount++;
      queryText += ` AND currency = $${paramCount}`;
      params.push(currency);
    }

    queryText += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);

    const result = await query(queryText, params);

    res.json({
      transactions: result.rows.map((t: any) => ({
        id: t.id,
        transactionId: t.transaction_id,
        userId: t.user_id,
        region: t.region,
        countryCode: t.country_code,
        type: t.type,
        currency: t.currency,
        amount: parseFloat(t.amount.toString()),
        source: t.source,
        destination: t.destination,
        status: t.status,
        adminBankAccount: t.admin_bank_account,
        externalBankAccount: t.external_bank_account,
        description: t.description,
        metadata: t.metadata,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
        completedAt: t.completed_at,
      })),
      pagination: {
        limit,
        offset,
        count: result.rows.length,
      },
    });
  } catch (error: any) {
    logger.error('Admin transactions error', { error });
    res.status(500).json({ error: error.message || 'Failed to fetch transactions' });
  }
});

// Get transactions by region
router.get('/transactions/region/:region', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { region } = req.params;
    const limit = parseInt(req.query.limit as string) || 100;
    const offset = parseInt(req.query.offset as string) || 0;

    const transactions = await transactionService.getAdminLedgerByRegion(region, limit, offset);

    res.json({
      region,
      transactions: transactions.map((t) => ({
        transactionId: t.transaction_id,
        userId: t.user_id,
        type: t.type,
        currency: t.currency,
        amount: parseFloat(t.amount.toString()),
        source: t.source,
        status: t.status,
        createdAt: t.created_at,
      })),
      pagination: {
        limit,
        offset,
        count: transactions.length,
      },
    });
  } catch (error: any) {
    logger.error('Admin region transactions error', { error });
    res.status(500).json({ error: error.message || 'Failed to fetch region transactions' });
  }
});

// Get statistics
router.get('/stats', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // Total users
    const usersResult = await query('SELECT COUNT(*) as count FROM users WHERE is_active = true');
    const totalUsers = parseInt(usersResult.rows[0].count);

    // Total transactions
    const txnResult = await query('SELECT COUNT(*) as count FROM transactions');
    const totalTransactions = parseInt(txnResult.rows[0].count);

    // Total volume by currency
    const volumeResult = await query(`
      SELECT 
        currency,
        SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END) as total_credits,
        SUM(CASE WHEN type = 'debit' THEN amount ELSE 0 END) as total_debits,
        COUNT(*) as transaction_count
      FROM admin_ledger
      WHERE status = 'completed'
      GROUP BY currency
    `);

    // Transactions by region
    const regionResult = await query(`
      SELECT 
        region,
        COUNT(*) as transaction_count,
        SUM(amount) as total_amount
      FROM admin_ledger
      WHERE status = 'completed'
      GROUP BY region
      ORDER BY transaction_count DESC
    `);

    // Transactions by status
    const statusResult = await query(`
      SELECT 
        status,
        COUNT(*) as count
      FROM admin_ledger
      GROUP BY status
    `);

    res.json({
      users: {
        total: totalUsers,
      },
      transactions: {
        total: totalTransactions,
        byStatus: statusResult.rows.reduce((acc: any, row: any) => {
          acc[row.status] = parseInt(row.count);
          return acc;
        }, {}),
      },
      volume: volumeResult.rows.map((row: any) => ({
        currency: row.currency,
        totalCredits: parseFloat(row.total_credits.toString()),
        totalDebits: parseFloat(row.total_debits.toString()),
        transactionCount: parseInt(row.transaction_count),
      })),
      regions: regionResult.rows.map((row: any) => ({
        region: row.region,
        transactionCount: parseInt(row.transaction_count),
        totalAmount: parseFloat(row.total_amount.toString()),
      })),
    });
  } catch (error: any) {
    logger.error('Admin stats error', { error });
    res.status(500).json({ error: error.message || 'Failed to fetch statistics' });
  }
});

// Get all users
router.get('/users', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await query(
      `SELECT id, email, first_name, last_name, region, country_code, 
              kyc_status, is_active, role, is_admin, created_at
       FROM users 
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    res.json({
      users: result.rows.map((u: any) => ({
        id: u.id,
        email: u.email,
        firstName: u.first_name,
        lastName: u.last_name,
        region: u.region,
        countryCode: u.country_code,
        kycStatus: u.kyc_status,
        isActive: u.is_active,
        role: u.role || 'user',
        isAdmin: u.is_admin || false,
        createdAt: u.created_at,
      })),
      pagination: {
        limit,
        offset,
        count: result.rows.length,
      },
    });
  } catch (error: any) {
    logger.error('Admin users error', { error });
    res.status(500).json({ error: error.message || 'Failed to fetch users' });
  }
});

export default router;

