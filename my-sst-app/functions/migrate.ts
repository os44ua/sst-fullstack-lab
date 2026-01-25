import { db } from './db/index';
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
