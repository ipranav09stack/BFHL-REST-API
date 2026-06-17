import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Unhandled exception: ${err.message}`, { stack: err.stack });

  res.status(500).json({
    is_success: false,
    message: 'Internal server error',
  });
};
