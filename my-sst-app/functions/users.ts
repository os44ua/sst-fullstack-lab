import { db } from './db/index';
import { users } from './db/schema';
import { migrate } from 'drizzle-orm/postgres-js/migrator';

export async function handler() {
  try {
    // 1. Пытаемся получить данные
    const result = await db.select().from(users);

    return {
      statusCode: 200,
      body: JSON.stringify(result),
    };
  } catch (error: any) {
    // 2. Если таблицы нет (ошибка), возвращаем описание, что делать дальше
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'База еще не готова или таблицы не существует',
        error: error.message,
      }),
    };
  }
}
