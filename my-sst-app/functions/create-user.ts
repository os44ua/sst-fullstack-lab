import { db } from './db/index';
import { user } from './db/schema'; // Мы изменили с users на user

export const handler = async (event: any) => {
  try {
    const body = JSON.parse(event.body || '{}');
    const nameToInsert = body.name || 'Anonymous';

    const newUser = await db
      .insert(user)
      .values({
        // Используем встроенную функцию Node.js, она не требует импортов
        id: crypto.randomUUID(),
        name: nameToInsert,
        email: `${nameToInsert.toLowerCase().replace(/\s+/g, '')}@example.com`,
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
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
