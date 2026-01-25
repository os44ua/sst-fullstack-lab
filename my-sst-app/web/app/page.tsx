export const dynamic = 'force-dynamic';

import { db } from '../db/index';
import { users } from '../db/schema';

export default async function Home() {
  // 1. Добавляем предохранитель для Vercel Build
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return (
      <main style={{ padding: '2rem' }}>
        <h1>Professional Dashboard</h1>
        <p>Loading for build...</p>
      </main>
    );
  }

  // 2. Основная логика, которая сработает уже в браузере
  let allUsers: { id: number; name: string }[] = [];
  try {
    allUsers = await db.select().from(users);
  } catch (e) {
    console.error('Database connection failed:', e);
  }

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Professional Dashboard</h1>
      <ul>
        {allUsers.map((u) => (
          <li key={u.id}>{u.name || 'Unnamed User'}</li>
        ))}
      </ul>
    </main>
  );
}
