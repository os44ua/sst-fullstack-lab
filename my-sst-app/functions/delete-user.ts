import { db } from './db/index';
import { user } from './db/schema'; // Changed from users to user
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  // id is now a string (UUID) from the new schema, so no need for parseInt
  const userId = event.pathParameters.id;

  try {
    // Perform deletion using the new table name
    await db.delete(user).where(eq(user.id, userId));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `User with ID ${userId} deleted successfully`,
      }),
    };
  } catch (error: any) {
    console.error('Delete error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Failed to delete user',
        error: error.message,
      }),
    };
  }
};
