import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { logger } from './utils/logger';
import { errorMiddleware } from './middlewares/error.middleware';
import bfhlRoutes from './routes/bfhl.routes';
import healthRoute from './routes/health.routes'

const app: Application = express();

// Middlewares
app.use(cors());
// Parse JSON and handle malformed JSON errors gracefully
app.use(express.json({ limit: '50mb' }), (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    logger.error(`Malformed JSON: ${err.message}`);
    return res.status(400).json({ is_success: false, message: 'Malformed JSON payload' });
  }
  next();
});

// Request Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const reqId = req.headers['x-request-id'] || 'UNKNOWN';
  logger.info(`Incoming ${req.method} ${req.url} - RequestId: ${reqId}`);
  next();
});

// Routes
app.use('/bfhl', bfhlRoutes);
app.use('/health', healthRoute)

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Global Error Handler
app.use(errorMiddleware);

export default app;
