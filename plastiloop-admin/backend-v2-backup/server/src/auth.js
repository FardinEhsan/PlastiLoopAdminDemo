// Middleware that protects routes: the request must carry a valid login cookie for an existing administrator.
import jwt from 'jsonwebtoken';
import { pool } from './db.js';

export const COOKIE = 'plastiloop_token';

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies[COOKIE];
    if (!token) return res.status(401).json({ error: 'Please log in.' });
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); } catch { return res.status(401).json({ error: 'Your session has expired. Please log in again.' }); }
    const [rows] = await pool.execute('SELECT id, name, email FROM administrators WHERE id = ?', [payload.id]);
    if (!rows[0]) return res.status(401).json({ error: 'Please log in.' });
    req.admin = rows[0];
    next();
  } catch (err) { next(err); }
}
