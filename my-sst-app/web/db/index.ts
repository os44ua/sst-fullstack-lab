import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { Resource } from 'sst';

const client = postgres({
  // @ts-ignore
  host: Resource.MyDatabase.host,
  // @ts-ignore
  port: Resource.MyDatabase.port,
  // @ts-ignore
  database: Resource.MyDatabase.database,
  // @ts-ignore
  username: Resource.MyDatabase.username,
  // @ts-ignore
  password: Resource.MyDatabase.password,
  /*
  ssl: false, // Внутри VPC без NAT это критически важно для первого запуска
  // ДОБАВЬ ЭТИ ДВЕ СТРОКИ:
  connect_timeout: 10,
  idle_timeout: 20,*/
  // ИЗМЕНЕНИЯ ТУТ:
  ssl: { rejectUnauthorized: false }, // Это "развяжет руки" драйверу // Обязательно для подключений извне VPC
  connect_timeout: 30, // Даем больше времени на "рукопожатие" с базой
  idle_timeout: 20,
  max: 1, // Для миграции лучше держать одно стабильное соединение
});

export const db = drizzle(client);
