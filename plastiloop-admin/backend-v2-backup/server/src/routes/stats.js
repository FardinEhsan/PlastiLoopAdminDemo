import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin } from '../auth.js';

const router = Router();
router.use(requireAdmin);

// GET /api/stats -> every number is calculated from the database at the moment of the request.
router.get('/', async (req, res, next) => {
  try {
    const [[c]] = await pool.query(`
      SELECT COUNT(*) AS total,
             COALESCE(SUM(status = 'pending'), 0)  AS pending,
             COALESCE(SUM(status = 'approved'), 0) AS approved,
             COALESCE(SUM(status = 'rejected'), 0) AS rejected
      FROM pickup_requests`);
    const [[u]] = await pool.query('SELECT COUNT(*) AS residents FROM users');
    // The requests that have been waiting the longest, so the admin sees what to review first.
    const [waiting] = await pool.query(`
      SELECT pr.id, pr.material_type, pr.estimated_kg, pr.created_at, us.full_name AS resident_name
      FROM pickup_requests pr JOIN users us ON us.id = pr.user_id
      WHERE pr.status = 'pending' ORDER BY pr.created_at ASC LIMIT 5`);
    res.json({
      counts: { total: Number(c.total), pending: Number(c.pending), approved: Number(c.approved), rejected: Number(c.rejected) },
      residents: Number(u.residents),
      waiting: waiting.map((r) => ({ ...r, estimated_kg: Number(r.estimated_kg) })),
    });
  } catch (err) { next(err); }
});

export default router;
