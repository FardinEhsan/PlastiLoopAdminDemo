// One shared connection pool to MySQL. Credentials come from server/.env and never reach the browser.
import 'dotenv/config';
import mysql from 'mysql2/promise';

export const connectionOptions = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // MySQL 8 logs in with caching_sha2_password, which needs this flag on a non-TLS connection.
  // It is only switched on when the database is on this same computer, where nobody can intercept it.
  allowPublicKeyRetrieval: ['localhost', '127.0.0.1'].includes(process.env.DB_HOST),
};

export const pool = mysql.createPool({ ...connectionOptions, database: process.env.DB_NAME, waitForConnections: true, connectionLimit: 10 });
