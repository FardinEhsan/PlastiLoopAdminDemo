// Creates the database and the three empty tables by running database/schema.sql.
import 'dotenv/config';
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import { connectionOptions } from '../src/db.js';

const sql = fs.readFileSync(new URL('../../database/schema.sql', import.meta.url), 'utf8');
try {
  // No "database" option here because the schema file creates it.
  const conn = await mysql.createConnection({ ...connectionOptions, multipleStatements: true });
  await conn.query(sql);
  await conn.end();
  console.log('Database and tables are ready (existing data was not touched).');
} catch (err) {
  console.error('Could not set up the database:', err.message);
  process.exit(1);
}
