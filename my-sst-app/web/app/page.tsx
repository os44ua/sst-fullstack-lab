'use client';

import { useEffect, useState } from 'react';
// Импортируем клиент авторизации (убедись, что путь верный, обычно это auth-client.ts)
import { authClient } from '@/lib/auth-client';

export default function Home() {
  // Получаем данные о сессии и пользователе
  const { data: session, isPending, error } = authClient.useSession();

  const [allUsers, setAllUsers] = useState<any[]>([]);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  // Функция для входа через Email
  const signIn = async () => {
    await authClient.signIn.social({
      provider: 'github', // Или "google", если ты настраивала
    });
  };

  // Функция для выхода
  const signOut = async () => {
    await authClient.signOut();
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
        {/* Шапка профиля */}
        <div className="bg-emerald-500 p-6 text-white text-center">
          <h1 className="text-2xl font-bold">Pro Dashboard</h1>
          {session ? (
            <div className="mt-2">
              <p className="text-emerald-50">Welcome, {session.user.name}!</p>
              <button
                onClick={signOut}
                className="mt-2 text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded"
              >
                Logout
              </button>
            </div>
          ) : (
            <p className="text-emerald-50">Please sign in to manage users</p>
          )}
        </div>

        {/* Контент: показываем управление пользователями только если залогинены */}
        {session ? (
          <div className="p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Database is ready!
            </h2>
            <div className="p-4 bg-emerald-50 rounded-lg text-emerald-800 text-sm">
              Ваши таблицы <b>user, session, account</b> теперь работают в
              связке с Better-Auth.
            </div>
          </div>
        ) : (
          <div className="p-10 text-center">
            <button
              onClick={signIn}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200"
            >
              Sign in with GitHub
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
