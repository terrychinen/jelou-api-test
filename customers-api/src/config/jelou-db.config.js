import mysql from 'mysql2/promise';
import 'dotenv/config';

export const pool = mysql.createPool({
  host: process.env.JELOU_DB_HOST,
  user: process.env.JELOU_DB_USER,
  password: process.env.JELOU_DB_PASSWORD,
  database: process.env.JELOU_DB_NAME,
  waitForConnections: true,
  connectionLimit: process.env.JELOU_DB_CONNECTION_LIMIT ?? 10,
  queueLimit: process.env.JELOU_DB_QUEUE_LIMIT ?? 0,
});
