// Custom Error Classes
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429);
  }
}

// Helper function to create error responses
const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      message: err.message,
      stack: err.stack,
      statusCode: err.statusCode,
      ...err
    }
  });
};

const sendErrorProd = (err, res) => {
  // Operational errors: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: {
        statusCode: err.statusCode
      }
    });
  } else {
    // Programming errors: don't leak error details
    console.error('ERROR 💥:', err);
    res.status(500).json({
      success: false,
      message: 'Something went wrong!',
      error: {
        statusCode: 500
      }
    });
  }
};

// Handle specific error types
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new ValidationError(message);
};

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `${field} '${value}' already exists. Please use another value.`;
  return new ConflictError(message);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data: ${errors.join('. ')}`;
  return new ValidationError(message);
};

const handleJWTError = () => {
  return new AuthenticationError('Invalid token. Please log in again.');
};

const handleJWTExpiredError = () => {
  return new AuthenticationError('Your token has expired. Please log in again.');
};

const handleMulterError = (err) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return new ValidationError('File too large. Maximum size is 5MB.');
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return new ValidationError('Too many files. Maximum is 5 files.');
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return new ValidationError('Unexpected file field.');
  }
  return new ValidationError('File upload error.');
};

// Main error handling middleware
export const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    // Handle specific error types
    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();
    if (error.name === 'MulterError') error = handleMulterError(error);

    sendErrorProd(error, res);
  }
};

// Async error handler wrapper
export const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 404 handler for undefined routes
export const notFound = (req, res, next) => {
  const message = `Route ${req.originalUrl} not found`;
  next(new NotFoundError(message));
};

// Rate limiting error handler
export const rateLimitHandler = (req, res) => {
  res.status(429).json({
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    error: {
      statusCode: 429,
      retryAfter: req.rateLimit?.resetTime
    }
  });
};

// Database connection error handler
export const handleDBError = (err) => {
  console.error('Database connection error:', err);
  
  if (err.name === 'MongoNetworkError') {
    console.error('MongoDB network error. Please check your connection.');
  } else if (err.name === 'MongooseServerSelectionError') {
    console.error('MongoDB server selection error. Please check if MongoDB is running.');
  } else if (err.name === 'MongoParseError') {
    console.error('MongoDB parse error. Please check your connection string.');
  }
  
  process.exit(1);
};

import mongoose from 'mongoose';
import taskScheduler from '../utils/taskScheduler.js';

// Graceful shutdown handler
export const gracefulShutdown = (server) => {
  return async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);

    // Stop cron tasks
    try {
      taskScheduler.stop();
      console.log('🛑 Task scheduler stopped');
    } catch (e) {
      console.error('Error stopping scheduler:', e.message);
    }

    // Close Mongo connection
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
        console.log('🔌 MongoDB connection closed');
      }
    } catch (e) {
      console.error('Error closing MongoDB connection:', e.message);
    }

    // Close HTTP server
    server.close(() => {
      console.log('💥 Process terminated!');
      process.exit(0);
    });
    
    // Force close after 10 seconds
    setTimeout(() => {
      console.log('⚠️  Forced shutdown!');
      process.exit(1);
    }, 10000);
  };
};

// Unhandled rejection handler
export const handleUnhandledRejections = () => {
  process.on('unhandledRejection', (err, promise) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error('Error:', err.message);
    console.error('Promise:', promise);
    process.exit(1);
  });
};

// Uncaught exception handler
export const handleUncaughtExceptions = () => {
  process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error('Error:', err);
    process.exit(1);
  });
};
