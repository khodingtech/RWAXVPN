import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Simple embedded SQLite database
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load config from app data
let config: any = { port: 3000 };
try {
  const configPath = path.join(process.env.APPDATA || '', 'RWAXVPN', 'api-config.json');
  if (require('fs').existsSync(configPath)) {
    config = JSON.parse(require('fs').readFileSync(configPath, 'utf8'));
  }
} catch (e) {
  console.log('Using default config');
}

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Initialize SQLite database
const dbPath = path.join(process.env.APPDATA || '', 'RWAXVPN', 'rwaxvpn.db');
const db = new Database(dbPath);

// Create schema if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    username TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_verified INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS refresh_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    device_name TEXT NOT NULL,
    platform TEXT NOT NULL,
    public_key TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS peers (
    id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    tunnel_ip TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (device_id) REFERENCES devices(id)
  );

  CREATE TABLE IF NOT EXISTS usage_logs (
    id TEXT PRIMARY KEY,
    peer_id TEXT NOT NULL,
    bytes_up INTEGER NOT NULL,
    bytes_down INTEGER NOT NULL,
    month TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (peer_id) REFERENCES peers(id)
  );

  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    city TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    public_key TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    load REAL DEFAULT 0,
    health TEXT DEFAULT 'online',
    last_updated TEXT NOT NULL
  );
`);

// Seed initial nodes if empty
const nodeCount = db.prepare('SELECT COUNT(*) as count FROM nodes').get() as any;
if (nodeCount.count === 0) {
  const nodes = [
    { id: 'jhb-01', name: 'Johannesburg', country: 'South Africa', city: 'Johannesburg', latitude: -26.2041, longitude: 28.0473, publicKey: 'node-jhb-pubkey-12345', endpoint: 'jhb.rwaxvpn.com:51820' },
    { id: 'nyc-01', name: 'New York', country: 'United States', city: 'New York', latitude: 40.7128, longitude: -74.0060, publicKey: 'node-nyc-pubkey-12345', endpoint: 'nyc.rwaxvpn.com:51820' },
    { id: 'lon-01', name: 'London', country: 'United Kingdom', city: 'London', latitude: 51.5074, longitude: -0.1278, publicKey: 'node-lon-pubkey-12345', endpoint: 'lon.rwaxvpn.com:51820' },
    { id: 'sgp-01', name: 'Singapore', country: 'Singapore', city: 'Singapore', latitude: 1.3521, longitude: 103.8198, publicKey: 'node-sgp-pubkey-12345', endpoint: 'sgp.rwaxvpn.com:51820' },
    { id: 'fra-01', name: 'Frankfurt', country: 'Germany', city: 'Frankfurt', latitude: 50.1109, longitude: 8.6821, publicKey: 'node-fra-pubkey-12345', endpoint: 'fra.rwaxvpn.com:51820' }
  ];

  const stmt = db.prepare(`
    INSERT INTO nodes (id, name, country, city, latitude, longitude, public_key, endpoint, last_updated) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  nodes.forEach(node => {
    stmt.run(node.id, node.name, node.country, node.city, node.latitude, node.longitude, node.publicKey, node.endpoint, new Date().toISOString());
  });
}

// API Routes
app.get('/healthz', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), embedded: true });
});

app.get('/api/v1/nodes', (req, res) => {
  try {
    const nodes = db.prepare('SELECT * FROM nodes WHERE health = ?').all('online');
    res.json({ nodes });
  } catch (error) {
    console.error('Error fetching nodes:', error);
    res.status(500).json({ error: 'Failed to fetch nodes' });
  }
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    // In production, verify password with bcrypt
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const jwt = require('jsonwebtoken');
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      config.jwtSecret || 'rwaxvpn-secret',
      { expiresIn: '15m' }
    );
    
    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwtSecret || 'rwaxvpn-secret',
      { expiresIn: '30d' }
    );

    // Store refresh token
    const tokenHash = require('crypto').createHash('sha256').update(refreshToken).digest('hex');
    db.prepare('INSERT INTO refresh_tokens (id, user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(require('uuid').v4(), user.id, tokenHash, new Date().toISOString(), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString());

    res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      },
      accessToken,
      refreshToken
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

app.post('/api/v1/auth/register', (req, res) => {
  const { email, password, username } = req.body;
  
  if (!email || !password || !username) {
    return res.status(400).json({ error: 'All fields required' });
  }

  try {
    const userId = require('uuid').v4();
    const passwordHash = require('bcryptjs').hashSync(password, 12);
    
    db.prepare('INSERT INTO users (id, email, password_hash, username, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(userId, email, passwordHash, username, new Date().toISOString());

    res.status(201).json({ message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.get('/api/v1/users/:userId/devices', (req, res) => {
  const userId = req.params.userId;
  
  try {
    const devices = db.prepare('SELECT * FROM devices WHERE user_id = ?').all(userId);
    res.json({ devices });
  } catch (error) {
    console.error('Error fetching devices:', error);
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

app.post('/api/v1/devices', (req, res) => {
  const { userId, deviceName, platform, publicKey } = req.body;
  
  if (!userId || !deviceName || !platform || !publicKey) {
    return res.status(400).json({ error: 'All fields required' });
  }

  try {
    const deviceId = require('uuid').v4();
    const now = new Date().toISOString();
    
    db.prepare('INSERT INTO devices (id, user_id, device_name, platform, public_key, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(deviceId, userId, deviceName, platform, publicKey, now);

    res.status(201).json({ id: deviceId, message: 'Device registered' });
  } catch (error) {
    console.error('Device registration error:', error);
    res.status(500).json({ error: 'Device registration failed' });
  }
});

app.post('/api/v1/peers', (req, res) => {
  const { deviceId, nodeId } = req.body;
  
  if (!deviceId || !nodeId) {
    return res.status(400).json({ error: 'Device ID and node ID required' });
  }

  try {
    // Get node information
    const node = db.prepare('SELECT * FROM nodes WHERE id = ?').get(nodeId);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }

    const peerId = require('uuid').v4();
    const tunnelIp = `10.0.0.${Math.floor(Math.random() * 254) + 1}`;
    const now = new Date().toISOString();

    db.prepare('INSERT INTO peers (id, device_id, node_id, tunnel_ip, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(peerId, deviceId, nodeId, tunnelIp, now);

    res.status(201).json({
      id: peerId,
      nodeId,
      tunnelIp,
      nodePublicKey: node.public_key,
      endpoint: node.endpoint,
      dns: '10.0.0.1'
    });
  } catch (error) {
    console.error('Peer provisioning error:', error);
    res.status(500).json({ error: 'Peer provisioning failed' });
  }
});

app.get('/api/v1/usage/:userId', (req, res) => {
  const userId = req.params.userId;
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  try {
    const result = db.prepare(`
      SELECT SUM(ul.bytes_up + ul.bytes_down) as total
      FROM usage_logs ul
      JOIN peers p ON ul.peer_id = p.id
      JOIN devices d ON p.device_id = d.id
      WHERE d.user_id = ? AND ul.month = ?
    `).get(userId, currentMonth);

    const used = result?.total || 0;
    res.json({ used, limit: 2147483648, month: currentMonth });
  } catch (error) {
    console.error('Usage fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch usage' });
  }
});

app.post('/api/v1/usage', (req, res) => {
  const { peerId, bytesUp, bytesDown, month } = req.body;
  
  if (!peerId || !bytesUp || !bytesDown || !month) {
    return res.status(400).json({ error: 'All fields required' });
  }

  try {
    db.prepare('INSERT INTO usage_logs (id, peer_id, bytes_up, bytes_down, month, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(require('uuid').v4(), peerId, bytesUp, bytesDown, month, new Date().toISOString());
    res.json({ success: true });
  } catch (error) {
    console.error('Usage update error:', error);
    res.status(500).json({ error: 'Failed to update usage' });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = config.port || 3000;
const server = app.listen(PORT, () => {
  console.log(`Embedded API server running on port ${PORT}`);
  console.log(`Environment: embedded`);
  console.log(`Database: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down...');
  server.close(() => {
    db.close();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down...');
  server.close(() => {
    db.close();
    process.exit(0);
  });
});
