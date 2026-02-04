import { Request, Response, NextFunction } from 'express';
import { query } from '../config/database';
import { verifyToken } from '../utils/jwt';
import { AuthRequest } from './auth';
import logger from '../config/logger';

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid authorization header' });
      return;
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    // Verify user is admin
    const result = await query(
      'SELECT id, is_active, is_admin, role FROM users WHERE id = $1',
      [payload.userId]
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      res.status(401).json({ error: 'User not found or inactive' });
      return;
    }

    const isAdmin = result.rows[0].is_admin === true || result.rows[0].role === 'admin';
    if (!isAdmin) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    req.user = payload;
    req.userId = payload.userId;
    req.isAdmin = true;
    next();
  } catch (error) {
    logger.error('Admin authentication error', { error });
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

