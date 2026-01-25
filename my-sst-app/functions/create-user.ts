import { db } from './db/index';
import { users } from './db/schema';

export const handler = async () => {
  try {
    // Для простоты обучения мы пока создадим пользователя с фиксированным именем
    // Позже мы научимся брать имя из тела запроса (body)
    const newUser = await db
      .insert(users)
      .values({
        name: 'Olga Pro Developer',
      })
      .returning(); // Команда .returning() просит базу вернуть нам созданную запись

    return {
      statusCode: 200,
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
