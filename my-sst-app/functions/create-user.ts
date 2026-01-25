import { db } from './db/index';
import { users } from './db/schema';

export const handler = async (event: any) => {
  try {
    // 1. Извлекаем имя из тела запроса (body)
    const body = JSON.parse(event.body || '{}');
    const nameToInsert = body.name || 'Anonymous';

    // 2. Вставляем РЕАЛЬНОЕ имя
    const newUser = await db
      .insert(users)
      .values({
        name: nameToInsert,
      })
      .returning();

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'User created successfully!',
        user: newUser[0],
      }),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to create user',
        error: String(error),
      }),
    };
  }
};
