import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import appConfig from './config/appConfig.js';
import logger from './utils/logger.js';
import errorHandler from './middleware/errorHandler.js';
import { NotFoundError } from './utils/errors.js';
import financeRoutes from './routes/financeRoutes.js';
import researchRoutes from './routes/researchRoutes.js';

const app = express();
const PORT = appConfig.port;

// Rate limiter configuration
const limiter = rateLimit({
  windowMs: appConfig.rateLimit.windowMs,
  max: appConfig.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again later.' },
});

// Security headers
app.use(helmet());

// Dynamic CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || appConfig.cors.allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn(`CORS blocked request from origin: ${origin}`);
      callback(new Error('Access blocked by CORS policy'), false);
    }
  },
  credentials: true,
}));

// Apply rate limiter to all routes
app.use(limiter);

app.use(express.json());

// Log HTTP requests using Morgan with log level streaming
app.use(morgan(
  appConfig.isDevelopment ? 'dev' : 'combined',
  {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }
));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: appConfig.env,
  });
});

// API Routes
app.use('/api/finance', financeRoutes);
app.use('/api/research', researchRoutes);

// 404 handler
app.use((req, res, next) => {
  next(new NotFoundError(`Endpoint ${req.originalUrl} not found`));
});

// Global Error Handler (must be the last middleware)
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  logger.info(`==================================================`);
  logger.info(`🚀 AI Investment Research Server running...`);
  logger.info(`📈 Port: ${PORT}`);
  logger.info(`🔧 Mode: ${appConfig.env}`);
  logger.info(`🔗 Health Check: http://localhost:${PORT}/api/health`);
  logger.info(`==================================================`);
});
