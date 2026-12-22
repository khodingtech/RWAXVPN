import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { routes } from './routes';
import { errorHandler } from './middleware/errorHandler';
import { logRequests } from './middleware/logger';
import { loadConfig, Config } from './config';
import { ProvisionService } from './services/ProvisionService';
import { AgentHub } from './agenthub/AgentHub';

const app = express();

// Load and validate configuration
const config: Config = loadConfig();

// Test database and Redis connectivity before starting
async function validateDependencies() {
  try {
    console.log('Checking database connection...');
    const pool = require('./db/pool').getPool();
    const client = await pool.connect();
    client.release();
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }

  try {
    console.log('Checking Redis connection...');
    const redis = require('./redis/client').getRedisClient();
    await redis.ping();
    console.log('✅ Redis connected');
  } catch (err) {
    console.error('❌ Redis connection failed:', err);
    process.exit(1);
  }
}

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*', // In production, set to actual domain
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Request logging (non-sensitive)
app.use(logRequests);

// Rate limiting on all routes
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});
app.use(limiter);

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  skip: (req) => !req.path.startsWith('/v1/auth/login'),
});

// Store config and services in app locals for routes to access
app.locals.config = config;
app.locals.provisionService = new ProvisionService();

// Route registration
app.use('/v1', authLimiter, routes);

// Health check (public)
app.get('/healthz', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling (must be last)
app.use(errorHandler);

// Start AgentHub (WebSocket server) for node agents
const agentHub = new AgentHub(3001);

// Start HTTP server
const PORT = config.port;

// Validate dependencies then start server
validateDependencies().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`\n✅ Control Plane API listening on port ${PORT}`);
    console.log(`Environment: ${config.nodeEnv}`);
    console.log(`Agent WebSocket: ws://localhost:3001`);
    console.log('\nReady to accept connections.\n`);
  });

  // Graceful shutdown
  const gracefulShutdown = (signal: string) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    
    // Close WebSocket server
    agentHub['wss'].close(() => {
      console.log('Agent WebSocket server closed.');
    });

    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
    // Force close after 5 seconds
    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 5000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
});

export { app, server };
