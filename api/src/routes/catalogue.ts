import { Router, Request, Response, NextFunction } from 'express';
import { getPool } from '../db/pool';

const router = Router();

// Get server catalogue (public)
router.get('/servers', async (req: Request, res: Response, next: NextFunction) => {
  const pool = getPool();

  try {
    const { rows } = await pool.query(
      `SELECT id, name, country, city, latitude, longitude, load_pct, health
       FROM nodes
       ORDER BY country, city`
    );

    res.status(200).json(
      rows.map((row) => ({
        id: row.id,
        name: row.name,
        country: row.country,
        city: row.city,
        lat: row.latitude,
        lng: row.longitude,
        load_pct: row.load_pct,
        health: row.health,
      }))
    );
  } catch (err) {
    next(err);
  }
});

export { router as catalogueRouter };
