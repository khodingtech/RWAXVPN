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

// Middleware
app.use(helmet());
app.use(cors());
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

// Store config and services in app locals for routes to access
app.locals.config = config;
app.locals.provisionService = new ProvisionService();

// Route registration
app.use('/v1', routes);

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
const server = app.listen(PORT, () => {
  console.log(`Control Plane API listening on port ${PORT}`);
  console.log(`Environment: ${config.nodeEnv}`);
  console.log(`Database: ${config.databaseUrl}`);
  console.log(`Redis: ${config.redisUrl}`);
  console.log(`Agent WebSocket URL: ${config.agentWsUrl}`);
});

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  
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

export { app, server };
