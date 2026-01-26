import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Используем обычные переменные окружения вместо Resource
const client = postgres({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
  connect_timeout: 30,
  idle_timeout: 20,
  max: 1,
});

export const db = drizzle(client, { schema });
