import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { pool } from './db.js';
import authRoutes from './routes/auth.js';
import requestRoutes from './routes/requests.js';
import statsRoutes from './routes/stats.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is missing or shorter than 32 characters. Copy server/.env.example to server/.env and set it.');
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Any error thrown in a route ends up here. Details go to the server log, not to the browser.
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

try {
  await pool.query('SELECT 1');
} catch (err) {
  console.error(`Cannot connect to MySQL (${err.code}). Check DB_* values in server/.env and that MySQL is running.`);
  process.exit(1);
}
const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`PlastiLoop API running on http://localhost:${port}`));
