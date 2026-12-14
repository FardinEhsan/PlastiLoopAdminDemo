import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin } from '../auth.js';

const router = Router();
router.use(requireAdmin); // every route below needs a logged-in administrator

const STATUSES = ['pending', 'approved', 'rejected'];

// Fetches one request with the resident's details and the reviewing administrator's name.
async function getRequest(id) {
  const [rows] = await pool.execute(`
    SELECT pr.id, pr.material_type, pr.estimated_kg, pr.pickup_address, pr.notes, pr.status,
           pr.created_at, pr.reviewed_at, ad.name AS reviewed_by_name,
           us.full_name AS resident_name, us.email AS resident_email, us.phone AS resident_phone
    FROM pickup_requests pr
    JOIN users us ON us.id = pr.user_id
    LEFT JOIN administrators ad ON ad.id = pr.reviewed_by
    WHERE pr.id = ?`, [id]);
  return rows[0] ? { ...rows[0], estimated_kg: Number(rows[0].estimated_kg) } : null;
}

// GET /api/requests?status=pending&search=rahim
router.get('/', async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const where = [];
    const params = [];
    if (status) {
      if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });
      where.push('pr.status = ?'); params.push(status);
    }
    if (typeof search === 'string' && search.trim()) {
      const like = `%${search.trim()}%`;
      where.push('(us.full_name LIKE ? OR pr.material_type LIKE ? OR CAST(pr.id AS CHAR) LIKE ?)');
      params.push(like, like, like);
    }
    const [rows] = await pool.execute(`
      SELECT pr.id, pr.material_type, pr.estimated_kg, pr.status, pr.created_at, us.full_name AS resident_name
      FROM pickup_requests pr JOIN users us ON us.id = pr.user_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY pr.created_at DESC, pr.id DESC`, params);
    res.json(rows.map((r) => ({ ...r, estimated_kg: Number(r.estimated_kg) })));
  } catch (err) { next(err); }
});

// GET /api/requests/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid request id.' });
    const request = await getRequest(id);
    if (!request) return res.status(404).json({ error: 'Request not found.' });
    res.json(request);
  } catch (err) { next(err); }
});

// PATCH /api/requests/:id/status  { status: 'approved' | 'rejected' }
router.patch('/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid request id.' });
    if (status !== 'approved' && status !== 'rejected') return res.status(400).json({ error: 'Status must be approved or rejected.' });

    // "AND status = 'pending'" means a request can only be decided once, even if two admins click at the same time.
    const [result] = await pool.execute(
      "UPDATE pickup_requests SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ? AND status = 'pending'",
      [status, req.admin.id, id]);
    if (result.affectedRows === 0) {
      return (await getRequest(id))
        ? res.status(409).json({ error: 'This request has already been reviewed.' })
        : res.status(404).json({ error: 'Request not found.' });
    }
    res.json(await getRequest(id));
  } catch (err) { next(err); }
});

export default router;
