import appConfig from '../config/appConfig.js';
import logger from '../utils/logger.js';

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  
  // Log all errors
  if (err.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - Unhandled Server Error: ${err.message}`, err);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - Client Error (${err.statusCode}): ${err.message}`);
  }

  // Response structure
  const response = {
    error: err.statusCode >= 500 ? 'Internal Server Error' : err.message,
    status: err.statusCode
  };

  // Include stack trace and original error message in development mode
  if (appConfig.isDevelopment) {
    response.message = err.message;
    response.stack = err.stack;
  }

  res.status(err.statusCode).json(response);
};

export default errorHandler;
