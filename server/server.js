import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';

// Import configurations
import connectDB from './config/db.js';

// Import routes
import apiRoutes from './routes/index.js';

// Import middleware
import {
  globalErrorHandler,
  notFound,
  rateLimitHandler,
  handleUnhandledRejections,
  handleUncaughtExceptions,
  gracefulShutdown
} from './middleware/errorHandler.js';

// Import task scheduler
import taskScheduler from './utils/taskScheduler.js';

// Handle uncaught exceptions
handleUncaughtExceptions();

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Handle unhandled promise rejections
handleUnhandledRejections();

const app = express();
const PORT = process.env.PORT || 8000;

// Trust proxy (for production deployment)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // Limit each IP
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Apply rate limiting to API routes
app.use('/api', limiter);

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001', 
      'http://localhost:5173', // Vite dev server
      'https://fintrack-app.com' // Production domain
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Request parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Prevent parameter pollution
app.use(hpp({
  whitelist: ['category', 'type', 'sort', 'tags']
}));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('combined'));
}

// Attach request ID and structured logging
import requestLogger from './middleware/requestLogger.js';
app.use(requestLogger);

// Production logging
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined', {
    skip: function (req, res) {
      return res.statusCode < 400;
    }
  }));
}

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to FinTrack API 🚀',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      transactions: '/api/transactions',
      categories: '/api/categories',
      budgets: '/api/budgets',
      reports: '/api/reports'
    },
    docs: 'See README.md for API documentation'
  });
});

// 404 handler
app.use(notFound);

// Global error handler
app.use(globalErrorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`\n🚀 FinTrack API Server running!`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Server: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api`);
  console.log(`⏰ Started at: ${new Date().toLocaleString()}\n`);
  
  // Start background task scheduler
  taskScheduler.start();
});

// Graceful shutdown handlers
process.on('SIGTERM', gracefulShutdown(server));
process.on('SIGINT', gracefulShutdown(server));
