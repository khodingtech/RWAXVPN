import { WebSocketServer, WebSocket } from 'ws';
import { getPool } from '../db/pool';
import { getRedisClient } from '../redis/client';

export interface AgentConnection {
  ws: WebSocket;
  nodeId: string;
  nodePublicKey: string;
}

export class AgentHub {
  private wss: WebSocketServer;
  private connections: Map<string, AgentConnection> = new Map(); // node_id -> connection

  constructor(private port: number = 3001) {
    try {
      this.wss = new WebSocketServer({ port });
      this.setupWebSocketServer();
    } catch (err) {
      console.error(`❌ Failed to start WebSocket server on port ${port}:`, err);
      process.exit(1);
    }
  }

  private setupWebSocketServer(): void {
    this.wss.on('error', (err) => {
      console.error('[AgentHub] WebSocket server error:', err);
    });

    this.wss.on('connection', (ws: WebSocket, req) => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('[AgentHub] Connection rejected: no auth header');
        ws.close(4001, 'Missing authorization header');
        return;
      }

      const token = authHeader.substring(7);
      this.validateToken(token)
        .then((node) => {
          if (!node) {
            console.log('[AgentHub] Connection rejected: invalid token');
            ws.close(4001, 'Invalid token');
            return;
          }

          console.log(`[AgentHub] Agent connected: node_id=${node.id}, name=${node.name}`);

          const connection: AgentConnection = {
            ws,
            nodeId: node.id,
            nodePublicKey: node.wg_public_key,
          };

          // Remove existing connection for this node (if any)
          if (this.connections.has(node.id)) {
            const existing = this.connections.get(node.id);
            if (existing) {
              existing.ws.close(4000, 'Replaced by new connection');
            }
          }

          this.connections.set(node.id, connection);

          ws.on('message', (data) => {
            const msg = JSON.parse(data.toString());
            this.handleMessage(connection, msg);
          });

          ws.on('close', (code, reason) => {
            console.log(`[AgentHub] Agent disconnected: node_id=${node.id}, code=${code}, reason=${reason.toString()}`);
            this.connections.delete(node.id);
          });

          ws.on('error', (err) => {
            console.error(`[AgentHub] Agent connection error: node_id=${node.id}`, err);
            this.connections.delete(node.id);
          });

          // Send hello_ack
          this.send(connection, {
            id: crypto.randomUUID(),
            type: 'hello_ack',
            payload: { server_time: new Date().toISOString() },
          });
        })
        .catch((err) => {
          console.error('[AgentHub] Token validation error:', err);
          ws.close(4001, 'Internal error');
        });
    });

    console.log(`[AgentHub] WebSocket server listening on port ${this.port}`);
  }

  private async validateToken(token: string): Promise<any | null> {
    const crypto = require('crypto');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const pool = getPool();
    const client = await pool.connect();

    try {
      const { rows } = await client.query(
        `SELECT n.id, n.name, n.wg_public_key
         FROM nodes n
         JOIN node_tokens nt ON n.id = nt.node_id
         WHERE nt.token_hash = $1 AND nt.revoked_at IS NULL`,
        [tokenHash]
      );

      return rows.length > 0 ? rows[0] : null;
    } finally {
      client.release();
    }
  }

  private handleMessage(connection: AgentConnection, msg: any): void {
    console.log(`[AgentHub] Received from ${connection.nodeId}:`, msg.type);

    switch (msg.type) {
      case 'agent_hello':
        // Already handled in connection handler
        break;
      case 'usage_report':
        this.handleUsageReport(connection, msg);
        break;
      case 'peer_expired':
        this.handlePeerExpired(connection, msg);
        break;
      case 'peer_add_ack':
      case 'peer_remove_ack':
        // Acknowledgments - no action needed
        break;
      case 'heartbeat':
        this.handleHeartbeat(connection, msg);
        break;
      case 'shutdown_drain':
        this.handleShutdownDrain(connection, msg);
        break;
      default:
        console.warn(`[AgentHub] Unknown message type: ${msg.type}`);
    }
  }

  private async handleUsageReport(connection: AgentConnection, msg: any): Promise<void> {
    // In production, accumulate bytes and update usage_monthly
    // For now, log the report
    console.log(`[Metering] Usage report for ${connection.nodeId}:`, msg.payload);
  }

  private async handlePeerExpired(connection: AgentConnection, msg: any): Promise<void> {
    // In production, update usage and set reconnect_required flag
    const peerPublicKey = msg.payload.public_key;
    console.log(`[AgentHub] Peer expired on ${connection.nodeId}: ${peerPublicKey}`);
  }

  private async handleHeartbeat(connection: AgentConnection, msg: any): Promise<void> {
    const pool = getPool();
    await pool.query(
      `UPDATE nodes SET last_heartbeat = NOW(), load_pct = $1, health = 'healthy'
       WHERE id = $2`,
      [msg.payload.load_pct, connection.nodeId]
    );
  }

  private async handleShutdownDrain(connection: AgentConnection, msg: any): Promise<void> {
    // In production, accumulate final usage and send shutdown_ack
    console.log(`[AgentHub] Shutdown drain from ${connection.nodeId}`);
    this.send(connection, {
      id: crypto.randomUUID(),
      type: 'shutdown_ack',
      payload: {},
    });
  }

  public send(connection: AgentConnection, msg: any): void {
    if (connection.ws.readyState === WebSocket.OPEN) {
      connection.ws.send(JSON.stringify(msg));
    }
  }

  public broadcastToNode(nodeId: string, msg: any): boolean {
    const connection = this.connections.get(nodeId);
    if (connection && connection.ws.readyState === WebSocket.OPEN) {
      connection.ws.send(JSON.stringify(msg));
      return true;
    }
    return false;
  }

  public broadcast(msg: any): void {
    for (const connection of this.connections.values()) {
      if (connection.ws.readyState === WebSocket.OPEN) {
        connection.ws.send(JSON.stringify(msg));
      }
    }
  }
}
