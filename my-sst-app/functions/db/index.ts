import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { Resource } from 'sst';

const client = postgres({
  host: Resource.MyDatabase.host,
  port: Resource.MyDatabase.port,
  database: Resource.MyDatabase.database,
  username: Resource.MyDatabase.username,
  password: Resource.MyDatabase.password,
  ssl: false, // Внутри VPC без NAT это критически важно для первого запуска
  // ДОБАВЬ ЭТИ ДВЕ СТРОКИ:
  connect_timeout: 10,
  idle_timeout: 20,
});

export const db = drizzle(client);
