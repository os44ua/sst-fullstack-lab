import { defineConfig } from 'drizzle-kit';
import { Resource } from 'sst';

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  out: './drizzle',
  /* dbCredentials: {
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'password',
    database: 'postgres',
    ssl: false,
  },*/
  dbCredentials: {
    host: Resource.MyDatabase.host, // Верни как было
    port: Resource.MyDatabase.port,
    user: Resource.MyDatabase.username,
    password: Resource.MyDatabase.password,
    database: Resource.MyDatabase.database,
    ssl: true, // Включаем SSL обратно
  },
});

/*import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    // Просто любая строка, чтобы drizzle-kit не ругался на отсутствие SST
    url: 'postgresql://localhost:5432/placeholder',
  },
});
*/
