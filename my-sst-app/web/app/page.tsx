export const dynamic = 'force-dynamic';
import { db } from '../db/index';
import { users } from '../db/schema';

export default async function Home() {
  const allUsers = await db.select().from(users);

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Professional Dashboard</h1>
      <ul>
        {allUsers.map((u) => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>
    </main>
  );
}
