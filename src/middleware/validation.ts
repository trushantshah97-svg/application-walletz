import { Request, Response, NextFunction } from 'express';
import { body, validationResult, param } from 'express-validator';

export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  next();
};

export const validateCurrency = param('currency').isIn(['INR', 'GBP', 'USD']);

export const validateRegister = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  body('firstName').optional().isString().trim(),
  body('lastName').optional().isString().trim(),
  body('phoneNumber').optional().isString(),
  body('countryCode').optional().isString().isLength({ min: 2, max: 3 }),
  body('region').optional().isString(),
];

export const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

export const validateFunding = [
  body('currency').isIn(['INR', 'GBP', 'USD']),
  body('amount').isFloat({ min: 0.01 }),
  body('source').isIn(['bank_account', 'credit_card', 'debit_card']),
  body('sourceReference').notEmpty().isString(),
  body('paymentMethodId').optional().isUUID(),
];

export const validateExternalPayment = [
  body('userId').isUUID(),
  body('currency').isIn(['INR', 'GBP', 'USD']),
  body('amount').isFloat({ min: 0.01 }),
  body('merchantBankAccount').notEmpty().isString(),
  body('idempotencyKey').optional().isString().isLength({ min: 1, max: 255 }),
];

