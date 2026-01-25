import { db } from './db/index';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
//import { sql } from 'drizzle-orm'; // ЭТОГО НЕ ХВАТАЛО

export async function handler() {
  try {
    // console.log('Cleaning and migrating...');
    // ЭТА СТРОКА УДАЛИТ ТАБЛИЦУ user ПЕРЕД ОБНОВЛЕНИЕМ
    // await db.execute(sql`DROP TABLE IF EXISTS "user" CASCADE`);

    console.log('Starting migration...');
    console.log('Current directory:', process.cwd());
    console.log('__dirname:', __dirname);

    // В Lambda SST копирует файлы в корень
    await migrate(db, { migrationsFolder: './drizzle' });

    console.log('Migration successful!');

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Success! Database schema updated.' }),
    };
  } catch (error: any) {
    console.error('Migration failed:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message,
        stack: error.stack,
        cwd: process.cwd(),
        dirname: __dirname,
      }),
    };
  }
}
