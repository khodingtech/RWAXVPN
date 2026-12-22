// Seed script for personal use VPN
// Creates the Johannesburg node and generates a token for the node agent

import { createHash } from 'crypto';
import { getPool } from './db/pool';

const nodeToken = process.env.JHB_NODE_TOKEN || 'test-node-token-' + Date.now();
const nodeTokenHash = createHash('sha256').update(nodeToken).digest('hex');

const seedSql = `
INSERT INTO nodes (name, country, city, latitude, longitude, wg_public_key, wg_endpoint, wg_interface, tunnel_cidr, dns_ip, health)
VALUES (
  'jhb-01',
  'Johannesburg',
  'South Africa',
  -26.2041,
  28.0473,
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
  '41.x.x.x:51820',
  'wg0',
  '10.100.0.0/24',
  '10.100.0.1',
  'healthy'
) RETURNING id;

INSERT INTO node_tokens (node_id, token_hash, created_at)
VALUES (
  (SELECT id FROM nodes WHERE name = 'jhb-01'),
  '${nodeTokenHash}',
  NOW()
);
`;

async function main() {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      "SELECT 1 FROM nodes WHERE name = 'jhb-01'"
    );

    if (rows.length > 0) {
      console.log('Johannesburg node already exists. Skipping seed.');
      await client.query('ROLLBACK');
      return;
    }

    console.log('Seeding Johannesburg node...');

    await client.query(seedSql);

    await client.query('COMMIT');

    console.log('Johannesburg node seeded successfully.');
    console.log(`Agent WebSocket token: ${nodeToken}`);
    console.log('Store this in /node-agent/config/agent.env as NODE_TOKEN');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding database:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
