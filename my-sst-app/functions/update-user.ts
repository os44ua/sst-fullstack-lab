import { db } from './db/index';
import { user } from './db/schema'; // Changed from users to user
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  try {
    // id is now a string (UUID) from the new schema
    const userId = event.pathParameters.id;
    const body = JSON.parse(event.body || '{}');
    const newName = body.name;

    if (!newName) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Name is required' }),
      };
    }

    // Update user in the new 'user' table
    const updatedUser = await db
      .update(user) // Changed from users
      .set({
        name: newName,
        updatedAt: new Date(), // Keeping updatedAt timestamp current
      })
      .where(eq(user.id, userId)) // No parseInt needed for text ID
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
    console.error('Update error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to update user',
        error: String(error),
      }),
    };
  }
};
