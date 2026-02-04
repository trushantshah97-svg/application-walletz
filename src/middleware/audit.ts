import { Request, Response, NextFunction } from 'express';
import { query } from '../config/database';
import { AuthRequest } from './auth';
import logger from '../config/logger';

export const auditLog = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = Date.now();
  const originalSend = res.send;

  // Capture request body (sanitize sensitive data)
  const requestBody = sanitizeRequestBody(req.body);

  res.send = function (body: any) {
    const duration = Date.now() - startTime;

    // Log to database asynchronously (don't block response)
    setImmediate(async () => {
      try {
        await query(
          `INSERT INTO audit_logs (
            user_id, action, resource_type, resource_id,
            ip_address, user_agent, request_body, response_status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            req.userId || null,
            `${req.method} ${req.path}`,
            req.route?.path || null,
            req.params?.id || null,
            req.ip || req.headers['x-forwarded-for'] || 'unknown',
            req.headers['user-agent'] || 'unknown',
            requestBody ? JSON.stringify(requestBody) : null,
            res.statusCode,
          ]
        );
      } catch (error) {
        logger.error('Failed to write audit log', { error });
      }
    });

    originalSend.call(this, body);
  };

  next();
};

const sanitizeRequestBody = (body: any): any => {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sanitized = { ...body };
  const sensitiveFields = ['password', 'password_hash', 'card_number', 'cvv', 'client_secret'];

  for (const field of sensitiveFields) {
    if (sanitized[field]) {
      sanitized[field] = '***REDACTED***';
    }
  }

  return sanitized;
};

