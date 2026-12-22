import { getPool } from '../db/pool';
import { getRedisClient } from '../redis/client';
import { WebSocketServer } from 'ws';

export interface PeerConfig {
  peer_id: string;
  node_public_key: string;
  node_endpoint: string;
  tunnel_ip: string;
  allowed_ips: string[];
  dns: string;
}

export class ProvisionService {
  constructor(private wss: WebSocketServer) {}

  /**
   * Provision a new peer/tunnel for a device on a specific node.
   */
  async provisionPeer(deviceId: string, nodeId: string): Promise<PeerConfig> {
    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Acquire lock on node for IP allocation
      const { rows: nodeRows } = await client.query(
        `SELECT id, wg_public_key, wg_endpoint, tunnel_cidr, dns_ip FROM nodes WHERE id = $1 FOR UPDATE`,
        [nodeId]
      );

      if (nodeRows.length === 0) {
        throw new Error('Node not found');
      }

      const node = nodeRows[0];

      // Check free-tier cap before provisioning
      const userId = await this.getUserIdForDevice(client, deviceId);
      if (await this.isCapExceeded(client, userId)) {
        throw new Error('2 GB monthly cap reached');
      }

      // Allocate tunnel IP
      const { rows: ipRows } = await client.query(
        `SELECT host(addr)::inet AS tunnel_ip
         FROM generate_series(
             (SELECT (tunnel_cidr)::inet FROM nodes WHERE id = $1),
             broadcast((SELECT tunnel_cidr FROM nodes WHERE id = $1))
         ) AS addr
         WHERE host(addr)::inet NOT IN (
             SELECT tunnel_ip FROM peers WHERE node_id = $1
         )
         LIMIT 1`,
        [nodeId]
      );

      if (ipRows.length === 0) {
        throw new Error('No tunnel IPs available on this node');
      }

      const tunnelIp = ipRows[0].tunnel_ip;

      // Insert peer
      const { rows: peerRows } = await client.query(
        `INSERT INTO peers (device_id, node_id, tunnel_ip)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [deviceId, nodeId, tunnelIp]
      );

      const peerId = peerRows[0].id;

      // Reset usage counter for this device/node if month changed
      const { rows: usageRows } = await client.query(
        `INSERT INTO usage_monthly (device_id, node_id, year_month, bytes_total)
         VALUES (
           (SELECT device_id FROM peers WHERE id = $1),
           $2,
           to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM'),
           0
         )
         ON CONFLICT (device_id, node_id, year_month)
         DO NOTHING
         RETURNING bytes_total`,
        [peerId, nodeId]
      );

      // Mark node as healthy
      await client.query(
        `UPDATE nodes SET last_heartbeat = NOW(), health = 'healthy' WHERE id = $1`,
        [nodeId]
      );

      await client.query('COMMIT');

      // Notify node agent via WebSocket
      await this.notifyAgentAddPeer(node.wg_public_key, tunnelIp);

      return {
        peer_id: peerId,
        node_public_key: node.wg_public_key,
        node_endpoint: node.wg_endpoint,
        tunnel_ip: `${tunnelIp}/32`,
        allowed_ips: ['0.0.0.0/0', '::/0'],
        dns: node.dns_ip,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Remove a peer (disconnect).
   */
  async removePeer(peerId: string): Promise<void> {
    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Get peer details for notification
      const { rows } = await client.query(
        `SELECT p.id, p.device_id, p.node_id, p.tunnel_ip,
                d.public_key AS device_public_key,
                n.wg_public_key AS node_public_key
         FROM peers p
         JOIN devices d ON p.device_id = d.id
         JOIN nodes n ON p.node_id = n.id
         WHERE p.id = $1`,
        [peerId]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        throw new Error('Peer not found');
      }

      const peer = rows[0];

      // Report final usage before removal
      // In production, agent would report this; we simulate here
      const { rows: usageRows } = await client.query(
        `UPDATE usage_monthly
         SET bytes_total = bytes_total + 0  -- Final delta would be reported by agent
         WHERE device_id = $1
           AND node_id = $2
           AND year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')
         RETURNING bytes_total`,
        [peer.device_id, peer.node_id]
      );

      // Remove peer
      await client.query(`DELETE FROM peers WHERE id = $1`, [peerId]);

      await client.query('COMMIT');

      // Notify node agent via WebSocket
      await this.notifyAgentRemovePeer(peer.node_public_key, peer.tunnel_ip);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Get current peer status and usage.
   */
  async getPeerStatus(peerId: string): Promise<{
    active: boolean;
    bytes_used: number;
    reconnect_required: boolean;
  }> {
    const pool = getPool();
    const client = await pool.connect();

    try {
      const { rows } = await client.query(
        `SELECT p.id, p.device_id, p.node_id,
                COALESCE(
                  (SELECT bytes_total FROM usage_monthly
                   WHERE device_id = p.device_id AND node_id = p.node_id
                     AND year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')), 0
                ) AS bytes_used,
                EXISTS(
                  SELECT 1 FROM peers WHERE device_id = p.device_id
                ) AS has_active_peer
         FROM peers p WHERE p.id = $1`,
        [peerId]
      );

      if (rows.length === 0) {
        return { active: false, bytes_used: 0, reconnect_required: false };
      }

      const peer = rows[0];
      
      // Check if reconnect is required (agent reported peer expired)
      const redis = getRedisClient();
      const reconnectKey = `reconnect:${peer.device_id}`;
      const reconnectRequired = await redis.get(reconnectKey) === 'true';

      return {
        active: peer.has_active_peer,
        bytes_used: parseInt(peer.bytes_used),
        reconnect_required: !!reconnectRequired,
      };
    } finally {
      client.release();
    }
  }

  // Private helpers

  private async getUserIdForDevice(client: any, deviceId: string): Promise<string> {
    const { rows } = await client.query(
      `SELECT user_id FROM devices WHERE id = $1`,
      [deviceId]
    );
    if (rows.length === 0) {
      throw new Error('Device not found');
    }
    return rows[0].user_id;
  }

  private async isCapExceeded(client: any, userId: string): Promise<boolean> {
    const { rows } = await client.query(
      `SELECT plan FROM users WHERE id = $1`,
      [userId]
    );
    
    if (rows.length === 0 || rows[0].plan !== 'free') {
      return false; // Unlimited plan, no cap
    }

    const { rows: usageRows } = await client.query(
      `SELECT COALESCE(SUM(bytes_total), 0) AS total
       FROM usage_monthly
       WHERE device_id IN (SELECT id FROM devices WHERE user_id = $1)
         AND year_month = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM')`,
      [userId]
    );

    const totalBytes = parseInt(usageRows[0].total);
    return totalBytes >= 2_147_483_648; // 2 GiB
  }

  private async notifyAgentAddPeer(nodePublicKey: string, tunnelIp: string): Promise<void> {
    // In production, broadcast to all connected agents and let the correct one respond
    // For now, this is a placeholder
    console.log(`[AgentHub] Would send add_peer command for ${tunnelIp} to node ${nodePublicKey}`);
  }

  private async notifyAgentRemovePeer(nodePublicKey: string, tunnelIp: string): Promise<void> {
    console.log(`[AgentHub] Would send remove_peer command for ${tunnelIp} to node ${nodePublicKey}`);
  }
}
