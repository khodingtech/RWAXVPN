import { Router, Request, Response, NextFunction } from 'express';
import { getPool } from '../db/pool';
import { authenticate, AuthRequest } from '../middleware/authenticate';

const router = Router();

// Get current account info
router.get('/account', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const pool = getPool();

  try {
    const userId = req.user?.sub;
    const { rows } = await pool.query(
      `SELECT id, email, email_verified, plan, status, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }

    const user = rows[0];

    // Get aggregate usage for current month
    const { rows: usageRows } = await pool.query(
      `SELECT COALESCE(SUM(bytes_total), 0) AS bytes_used
       FROM usage_monthly
       WHERE device_id IN (SELECT id FROM devices WHERE user_id = $1)
         AND year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')`,
      [userId]
    );

    res.status(200).json({
      id: user.id,
      email: user.email,
      email_verified: user.email_verified,
      plan: user.plan,
      status: user.status,
      created_at: user.created_at.toISOString(),
      bytes_used: parseInt(usageRows[0].bytes_used),
    });
  } catch (err) {
    next(err);
  }
});

// Export account data (POPIA right of access)
router.get('/account/export', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const pool = getPool();

  try {
    const userId = req.user?.sub;
    const { rows: userRows } = await pool.query(
      `SELECT id, email, plan, created_at FROM users WHERE id = $1`,
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }

    const user = userRows[0];

    const { rows: deviceRows } = await pool.query(
      `SELECT id, name, platform, created_at FROM devices WHERE user_id = $1`,
      [userId]
    );

    const { rows: usageRows } = await pool.query(
      `SELECT device_id, node_id, year_month, bytes_total
       FROM usage_monthly
       WHERE device_id IN (SELECT id FROM devices WHERE user_id = $1)
       ORDER BY year_month DESC, created_at DESC`,
      [userId]
    );

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        plan: user.plan,
        created_at: user.created_at.toISOString(),
      },
      devices: deviceRows.map((row) => ({
        id: row.id,
        name: row.name,
        platform: row.platform,
        created_at: row.created_at.toISOString(),
      })),
      usage: usageRows.map((row) => ({
        device_id: row.device_id,
        node_id: row.node_id,
        year_month: row.year_month,
        bytes_total: row.bytes_total,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// Delete account (POPIA right to deletion)
router.delete('/account', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const userId = req.user?.sub;

    // Note: We retain financial records required by South African law
    // but we delete all personal data linked to the user

    // Delete devices (cascades to peers, usage_monthly)
    await client.query(`DELETE FROM devices WHERE user_id = $1`, [userId]);

    // Delete user
    await client.query(`DELETE FROM users WHERE id = $1`, [userId]);

    // Delete sybil records
    await client.query(`DELETE FROM sybil_ip_hmacs WHERE user_id = $1`, [userId]);

    // Delete auth-related records
    await client.query(`DELETE FROM refresh_tokens WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM email_verifications WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM password_resets WHERE user_id = $1`, [userId]);

    await client.query('COMMIT');

    res.status(200).json({ message: 'Account deleted successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

export { router as accountRouter };
