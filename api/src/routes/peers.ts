import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { ProvisionService } from '../services/ProvisionService';
import { authenticate, AuthRequest } from '../middleware/authenticate';

const router = Router();

// Provision a new peer (connect)
router.post(
  '/peers',
  authenticate,
  body('node_id').isString(),
  body('device_id').isString(),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    try {
      const { node_id, device_id } = req.body;
      const provisionService = req.app.locals.provisionService as ProvisionService;
      const config = req.app.locals.config;

      // Verify device ownership
      const pool = require('../db/pool').getPool();
      const client = await pool.connect();
      try {
        const { rows } = await client.query(
          `SELECT user_id FROM devices WHERE id = $1`,
          [device_id]
        );
        if (rows.length === 0 || rows[0].user_id !== req.user?.sub) {
          return res.status(403).json({ error: 'FORBIDDEN', message: 'Device not owned by user' });
        }
      } finally {
        client.release();
      }

      const peerConfig = await provisionService.provisionPeer(device_id, node_id);
      res.status(201).json(peerConfig);
    } catch (err: any) {
      if (err.message === '2 GB monthly cap reached') {
        res.status(403).json({ error: 'CAP_EXCEEDED', message: '2 GB monthly cap reached' });
      } else if (err.message === 'Node not found') {
        res.status(404).json({ error: 'NODE_NOT_FOUND', message: 'Node not found' });
      } else if (err.message === 'No tunnel IPs available on this node') {
        res.status(503).json({ error: 'NO_TUNNEL_IPS', message: 'No tunnel IPs available' });
      } else {
        next(err);
      }
    }
  }
);

// Explicit disconnect
router.post('/peers/:id/disconnect', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: peerId } = req.params;
    const provisionService = req.app.locals.provisionService as ProvisionService;

    // Verify ownership
    const pool = require('../db/pool').getPool();
    const client = await pool.connect();
    try {
      const { rows } = await client.query(
        `SELECT device_id FROM peers WHERE id = $1`,
        [peerId]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: 'PEER_NOT_FOUND', message: 'Peer not found' });
      }
      
      const { rows: deviceRows } = await client.query(
        `SELECT user_id FROM devices WHERE id = $1`,
        [rows[0].device_id]
      );
      
      if (deviceRows.length === 0 || deviceRows[0].user_id !== req.user?.sub) {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'Peer not owned by user' });
      }
    } finally {
      client.release();
    }

    await provisionService.removePeer(peerId);
    res.status(200).json({ message: 'Disconnected successfully' });
  } catch (err: any) {
    if (err.message === 'Peer not found') {
      res.status(404).json({ error: 'PEER_NOT_FOUND', message: 'Peer not found' });
    } else {
      next(err);
    }
  }
});

// Get peer status
router.get('/peers/status', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const provisionService = req.app.locals.provisionService as ProvisionService;

    // For Phase 1, we return status for the user's active peer
    // In production, this would query the database for the current active peer
    res.status(200).json({
      active: false, // Placeholder
      bytes_used: 0, // Placeholder
      reconnect_required: false,
    });
  } catch (err) {
    next(err);
  }
});

export { router as peersRouter };
