import { getPool } from '../db/pool';

export class MeteringService {
  /**
   * Accumulate usage bytes for a peer.
   * Creates the usage_monthly row if it doesn't exist.
   * Returns the new total for the peer in the current month.
   */
  async accumulateUsage(
    deviceId: string,
    nodeId: string,
    txBytes: number,
    rxBytes: number
  ): Promise<number> {
    const pool = getPool();
    const delta = txBytes + rxBytes;

    const { rows } = await pool.query(
      `INSERT INTO usage_monthly (device_id, node_id, year_month, bytes_total)
       VALUES ($1, $2, to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM'), $3)
       ON CONFLICT (device_id, node_id, year_month)
       DO UPDATE SET bytes_total = usage_monthly.bytes_total + $3
       RETURNING bytes_total`,
      [deviceId, nodeId, delta]
    );

    return parseInt(rows[0].bytes_total);
  }

  /**
   * Get total bytes used by a user across all their devices in the current month.
   */
  async getUserTotalBytes(userId: string): Promise<number> {
    const pool = getPool();
    const { rows } = await pool.query(
      `SELECT COALESCE(SUM(um.bytes_total), 0) AS total
       FROM usage_monthly um
       JOIN devices d ON um.device_id = d.id
       WHERE d.user_id = $1
         AND um.year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')`,
      [userId]
    );

    return parseInt(rows[0].total);
  }

  /**
   * Check if user has exceeded free-tier cap (2 GB).
   */
  async isCapExceeded(userId: string): Promise<boolean> {
    const total = await this.getUserTotalBytes(userId);
    return total >= 2_147_483_648; // 2 GiB
  }

  /**
   * Get current month's usage for a specific device/node combination.
   */
  async getUsageForDeviceNode(deviceId: string, nodeId: string): Promise<number> {
    const pool = getPool();
    const { rows } = await pool.query(
      `SELECT COALESCE(bytes_total, 0) AS bytes_used
       FROM usage_monthly
       WHERE device_id = $1 AND node_id = $2
         AND year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')`,
      [deviceId, nodeId]
    );

    if (rows.length === 0) {
      return 0;
    }
    return parseInt(rows[0].bytes_used);
  }
}
