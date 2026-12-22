import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../db/pool';
import { AuthRequest } from '../middleware/authenticate';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// Register a new device
router.post(
  '/devices',
  authenticate,
  body('public_key').isString().matches(/^[A-Za-z0-9+/=]{43}$/), // Base64-encoded 32-byte key
  body('name').isString().isLength({ max: 100 }),
  body('platform').isString().isIn(['android', 'ios', 'windows']),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ error: 'VALIDATION_ERROR', message: errors.array()[0].msg });
    }

    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const userId = req.user?.sub;
      const { public_key, name, platform } = req.body;

      // Check device limit (1 for Phase 1)
      const { rows: limitRows } = await client.query(
        `SELECT COUNT(*)::int AS count FROM devices WHERE user_id = $1`,
        [userId]
      );
      const currentCount = limitRows[0].count;
      const maxDevices = 1; // Phase 1 limit

      if (currentCount >= maxDevices) {
        await client.query('ROLLBACK');
        return res.status(422).json({
          error: 'DEVICE_LIMIT_REACHED',
          message: `Device limit (${maxDevices}) reached. Delete an existing device to add a new one.`,
        });
      }

      // Insert device
      const { rows } = await client.query(
        `INSERT INTO devices (user_id, public_key, name, platform)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, platform, created_at`,
        [userId, public_key, name, platform]
      );

      await client.query('COMMIT');

      res.status(201).json({
        id: rows[0].id,
        name: rows[0].name,
        platform: rows[0].platform,
        created_at: rows[0].created_at.toISOString(),
      });
    } catch (err) {
      await client.query('ROLLBACK');
      if ((err as any).code === '23505') { // Duplicate public_key
        res.status(409).json({ error: 'DEVICE_EXISTS', message: 'Device with this public key already registered' });
      } else {
        next(err);
      }
    } finally {
      client.release();
    }
  }
);

// List devices
router.get('/devices', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const pool = getPool();

  try {
    const userId = req.user?.sub;
    const { rows } = await pool.query(
      `SELECT id, name, platform, created_at FROM devices WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );

    res.status(200).json(
      rows.map((row) => ({
        id: row.id,
        name: row.name,
        platform: row.platform,
        created_at: row.created_at.toISOString(),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// Delete device
router.delete('/devices/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userId = req.user?.sub;
    const { id: deviceId } = req.params;

    // Verify ownership
    const { rows } = await client.query(
      `SELECT user_id FROM devices WHERE id = $1`,
      [deviceId]
    );

    if (rows.length === 0 || rows[0].user_id !== userId) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'DEVICE_NOT_FOUND', message: 'Device not found or not owned' });
    }

    // Delete device (cascades to peers)
    await client.query(`DELETE FROM devices WHERE id = $1`, [deviceId]);

    await client.query('COMMIT');

    res.status(200).json({ message: 'Device deleted successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

export { router as devicesRouter };
