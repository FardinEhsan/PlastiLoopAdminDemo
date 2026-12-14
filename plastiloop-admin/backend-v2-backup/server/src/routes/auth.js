import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { COOKIE, requireAdmin } from '../auth.js';

const router = Router();
// Used so a wrong email takes as long to reject as a wrong password (avoids revealing which emails exist).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

// POST /api/auth/login  { email, password }
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Enter your email and password.' });
    }
    const [rows] = await pool.execute('SELECT id, name, email, password_hash FROM administrators WHERE email = ?', [email.trim().toLowerCase()]);
    const admin = rows[0];
    const ok = await bcrypt.compare(password, admin ? admin.password_hash : DUMMY_HASH);
    if (!admin || !ok) return res.status(401).json({ error: 'Incorrect email or password.' });

    const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    // httpOnly: JavaScript in the browser cannot read this cookie, so it is not stored in localStorage.
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 });
    res.json({ id: admin.id, name: admin.name, email: admin.email });
  } catch (err) { next(err); }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => { res.clearCookie(COOKIE); res.json({ ok: true }); });

// GET /api/auth/me  -> who is logged in (used when the page loads)
router.get('/me', requireAdmin, (req, res) => res.json(req.admin));

export default router;
