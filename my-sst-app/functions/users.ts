import { db } from './db/index';
import { user } from './db/schema'; // Единственное число, как в вашей схеме

export const handler = async () => {
  try {
    // Получаем всех пользователей из новой таблицы 'user'
    const allUsers = await db.select().from(user);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(allUsers), // Возвращаем массив!
    };
  } catch (error: any) {
    console.error('Fetch error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to fetch users',
        error: error.message,
      }),
    };
  }
};
