import { db } from './db';
import { sql } from 'drizzle-orm';
import { readFileSync, readdirSync } from 'fs';
import path from 'path';

export async function runMigration() {
  try {
    console.log('--- Начало миграции ---');
    // Путь к папке с sql файлами (в корне проекта)
    const migrationsPath = './functions/drizzle';
    const files = readdirSync(migrationsPath).filter((f) => f.endsWith('.sql'));

    for (const file of files) {
      console.log(`Выполняю файл: ${file}...`);
      const content = readFileSync(path.join(migrationsPath, file), 'utf8');
      await db.execute(sql.raw(content));
    }
    console.log('--- Миграция успешно завершена! ---');
  } catch (error) {
    console.error('Ошибка миграции:', error);
  }
}

// Если запускаем напрямую
if (require.main === module) {
  runMigration();
}
