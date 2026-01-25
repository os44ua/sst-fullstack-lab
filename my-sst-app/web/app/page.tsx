'use client'; // Обязательно добавляем эту строку в самый верх!

import { useEffect, useState } from 'react';

export default function Home() {
  const [allUsers, setAllUsers] = useState<
    { id: number; name: string | null }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Эта функция сработает только в браузере у пользователя
    const fetchData = async () => {
      try {
        // Мы будем запрашивать данные через ваш API URL
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/users`
        );
        const data = await response.json();
        setAllUsers(data);
      } catch (e) {
        console.error('Failed to fetch users:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Professional Dashboard</h1>
      {loading ? (
        <p>Loading users...</p>
      ) : (
        <ul>
          {allUsers.map((u) => (
            <li key={u.id}>{u.name || 'Unnamed User'}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
