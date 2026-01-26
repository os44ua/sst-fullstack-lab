/*import { db } from './db/index';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { sql } from 'drizzle-orm';

export async function handler() {
  try {
    console.log('Starting migration check...');

    /**
     * РЕЖИМ ОЧИСТКИ (Раскомментировать только при критических ошибках схемы!)
     * ----------------------------------------------------------------------
     * await db.execute(sql`DROP TABLE IF EXISTS "user" CASCADE`);
     * await db.execute(sql`DROP TABLE IF EXISTS "__drizzle_migrations" CASCADE`);
     * console.log('Database cleared for fresh start.');
     */
/*
    // 1. Запуск стандартной миграции
    // Drizzle сам проверит таблицу __drizzle_migrations и применит только НОВЫЕ файлы
    await migrate(db, { migrationsFolder: 'drizzle' });

    console.log('Migration step finished.');

    // 2. Получаем текущий список колонок для подтверждения успеха
    const columns = await db.execute(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'user'
    `);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Success! Database is up to date.',
        table: 'user',
        columns: columns.map((c) => c.column_name), // Возвращаем только имена колонок для краткости
      }),
    };
  } catch (error: any) {
    console.error('Migration failed:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Migration failed',
        error: error.message,
      }),
    };
  }
}
*/
/*
import { db } from './db/index';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

export const handler = async () => {
  try {
    console.log('Running migration...');

    // Просто запускаем миграцию. Drizzle сам поймет, что делать,
    // если мы не будем навязывать ему создание схем.
    await migrate(db, {
      migrationsFolder: './drizzle',
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Database migrated successfully' }),
    };
  } catch (error: any) {
    console.error('Migration error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Migration failed',
        error: error.message,
        // Если база скажет "no pg_hba.conf entry", значит дело в SSL
      }),
    };
  }
};*/
import { db } from './db/index';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import path from 'path'; // Добавь этот импорт

export const handler = async () => {
  try {
    console.log('Running migration...');
    // Используем __dirname для надежности в среде Lambda
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, './drizzle'),
    });
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Database migrated successfully' }),
    };
  } catch (error: any) {
    console.error('Migration error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Migration failed',
        error: error.message,
      }),
    };
  }
};
