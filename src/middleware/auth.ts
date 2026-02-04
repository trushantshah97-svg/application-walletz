import { Request, Response, NextFunction } from 'express';
import { verifyToken, JWTPayload } from '../utils/jwt';
import { query } from '../config/database';
import logger from '../config/logger';

export interface AuthRequest extends Request {
  user?: JWTPayload;
  userId?: string;
  isAdmin?: boolean;
}

export const authenticateJWT = async (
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

    // Verify user still exists and is active
    if (payload.type === 'user') {
      const result = await query(
        'SELECT id, is_active, is_admin, role FROM users WHERE id = $1',
        [payload.userId]
      );
      if (result.rows.length === 0 || !result.rows[0].is_active) {
        res.status(401).json({ error: 'User not found or inactive' });
        return;
      }
      req.isAdmin = result.rows[0].is_admin === true || result.rows[0].role === 'admin';
    }

    req.user = payload;
    req.userId = payload.userId;
    next();
  } catch (error) {
    logger.error('Authentication error', { error });
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const authenticateExternalApp = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Check for OAuth2 Bearer token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Development mode: Allow test token
      if (process.env.NODE_ENV === 'development' && token === 'dev-token-placeholder') {
        logger.warn('Development mode: Accepting test token');
        req.user = {
          userId: 'dev-external-app',
          email: '',
          type: 'external_app',
          externalAppId: 'dev-external-app',
        };
        req.userId = 'dev-external-app';
        next();
        return;
      }

      try {
        const payload = verifyToken(token);

        if (payload.type === 'external_app' && payload.externalAppId) {
          // Verify external app exists and is active
          const result = await query(
            'SELECT id, is_active FROM external_applications WHERE id = $1',
            [payload.externalAppId]
          );
          if (result.rows.length > 0 && result.rows[0].is_active) {
            req.user = payload;
            req.userId = payload.externalAppId;
            next();
            return;
          }
        }
      } catch (error) {
        // Token verification failed, continue to HMAC check
      }
    }

    // Check for HMAC signature
    const signature = req.headers['x-signature'] as string;
    const timestamp = req.headers['x-timestamp'] as string;
    const clientId = req.headers['x-client-id'] as string;

    if (signature && timestamp && clientId) {
      // Verify timestamp (prevent replay attacks)
      const requestTime = parseInt(timestamp);
      const currentTime = Date.now();
      if (Math.abs(currentTime - requestTime) > 5 * 60 * 1000) {
        // 5 minutes tolerance
        res.status(401).json({ error: 'Request timestamp expired' });
        return;
      }

      // Get external app
      const appResult = await query(
        'SELECT id, hmac_secret_hash, is_active FROM external_applications WHERE client_id = $1',
        [clientId]
      );

      if (appResult.rows.length === 0 || !appResult.rows[0].is_active) {
        // In development, allow any client ID if NODE_ENV is development
        if (process.env.NODE_ENV === 'development') {
          logger.warn('Development mode: Accepting external app request without registration', { clientId });
          req.user = {
            userId: 'dev-external-app',
            email: '',
            type: 'external_app',
            externalAppId: 'dev-external-app',
          };
          req.userId = 'dev-external-app';
          next();
          return;
        }
        res.status(401).json({ error: 'Invalid client ID' });
        return;
      }

      // In production, decrypt and verify HMAC
      // For development, accept if client exists
      req.user = {
        userId: appResult.rows[0].id,
        email: '',
        type: 'external_app',
        externalAppId: appResult.rows[0].id,
      };
      req.userId = appResult.rows[0].id;
      next();
      return;
    }

    res.status(401).json({ error: 'Missing authentication credentials' });
  } catch (error) {
    logger.error('External app authentication error', { error });
    res.status(401).json({ error: 'Authentication failed' });
  }
};

