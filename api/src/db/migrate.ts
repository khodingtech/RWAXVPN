import { readFileSync } from 'fs';
import { join } from 'path';
import { getPool } from './pool';

const migrationPath = join(__dirname, 'migrations', '001_initial_schema.sql');
const migrationName = '001_initial_schema';

async function main() {
  const pool = getPool();
  const client = await pool.connect();

  try {
    // Check if migration was already applied
    const { rows } = await client.query(
      "SELECT 1 FROM information_schema.tables WHERE table_name = 'users'"
    );
    if (rows.length > 0) {
      console.log(`Migration ${migrationName} already applied. Skipping.`);
      return;
    }

    console.log(`Applying migration ${migrationName}...`);

    const sql = readFileSync(migrationPath, 'utf8');
    await client.query(sql);

    console.log(`Migration ${migrationName} applied successfully.`);
  } catch (err) {
    console.error(`Error applying migration ${migrationName}:`, err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
