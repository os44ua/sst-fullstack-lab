import { db } from './db/index';
import { users } from './db/schema';
import { eq } from 'drizzle-orm';

export const handler = async (event: any) => {
  const userId = event.pathParameters.id;

  await db.delete(users).where(eq(users.id, parseInt(userId)));

  return {
    statusCode: 200,
    body: JSON.stringify({ message: `User ${userId} deleted` }),
  };
};
