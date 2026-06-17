import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { logger } from '../utils/logger';

export const validateBfhlRequest = [
  body('data')
    .exists()
    .withMessage('data field is required')
    .isArray()
    .withMessage('data must be an array'),

  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn(`Validation failed for request ${req.headers['x-request-id'] || 'UNKNOWN'}: ${JSON.stringify(errors.array())}`);
      return res.status(400).json({
        is_success: false,
        message: 'Validation error',
        errors: errors.array(),
      });
    }
    next();
  },
];
