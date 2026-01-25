import { db } from './db/index';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  try {
    const userId = event.pathParameters.id;
    const body = JSON.parse(event.body || '{}');
    const newName = body.name;

    if (!newName) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Name is required' }),
      };
    }

    const updatedUser = await db
      .update(users)
      .set({ name: newName })
      .where(eq(users.id, parseInt(userId)))
      .returning();

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'User updated successfully!',
        user: updatedUser[0],
      }),
    };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: String(error) }) };
  }
};
