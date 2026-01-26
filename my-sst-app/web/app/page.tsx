'use client';

import { useEffect, useState } from 'react';
import { authClient } from '../lib/auth-client';

export default function Home() {
  const { data: session } = authClient.useSession();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [customers, setCustomers] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Загрузка списка клиентов
  const fetchCustomers = async () => {
    if (!apiUrl) return;
    try {
      const res = await fetch(`${apiUrl}/customers`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error('Failed to fetch customers', err);
    }
  };

  useEffect(() => {
    if (session) fetchCustomers();
  }, [session, apiUrl]);

  // 2. Добавление или Обновление (Save)
  const saveCustomer = async () => {
    if (!newName || !apiUrl) return;
    setIsLoading(true);

    const isEdit = !!editingId;
    const url = isEdit
      ? `${apiUrl}/customers/${editingId}`
      : `${apiUrl}/customers`;
    const method = isEdit ? 'PATCH' : 'POST';

    await fetch(url, {
      method: method,
      body: JSON.stringify({
        name: newName,
        email: isEdit
          ? undefined
          : `${newName.toLowerCase().replace(/\s/g, '')}@test.com`,
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    setNewName('');
    setEditingId(null);
    await fetchCustomers();
    setIsLoading(false);
  };

  // 3. Удаление
  const deleteCustomer = async (id: string) => {
    if (!confirm('Are you sure?') || !apiUrl) return;
    await fetch(`${apiUrl}/customers/${id}`, { method: 'DELETE' });
    await fetchCustomers();
  };

  // 4. Вход/Выход из твоего старого файла
  const signIn = async () =>
    await authClient.signIn.social({ provider: 'github' });
  const signOut = async () => await authClient.signOut();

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
            <p className="text-emerald-50">
              Please sign in to manage customers
            </p>
          )}
        </div>

        {session ? (
          <div className="p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Customer Management
            </h2>

            {/* Форма добавления/редактирования */}
            <div className="flex gap-2 mb-6">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={
                  editingId ? 'Edit name...' : 'New customer name...'
                }
                className="flex-1 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <button
                onClick={saveCustomer}
                disabled={isLoading}
                className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-600 disabled:opacity-50 transition-colors"
              >
                {isLoading ? '...' : editingId ? 'Save' : 'Add'}
              </button>
              {editingId && (
                <button
                  onClick={() => {
                    setEditingId(null);
                    setNewName('');
                  }}
                  className="text-slate-400 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Список клиентов */}
            <div className="space-y-3">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-emerald-200 transition-colors"
                >
                  <div>
                    <div className="font-medium text-slate-700">{c.name}</div>
                    <div className="text-xs text-slate-400">{c.email}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setNewName(c.name);
                      }}
                      className="text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCustomer(c.id)}
                      className="text-red-400 hover:bg-red-50 px-2 py-1 rounded text-xs font-semibold"
                    >
                      Del
                    </button>
                  </div>
                </div>
              ))}
              {customers.length === 0 && (
                <p className="text-center text-slate-400 text-sm py-4 italic">
                  No customers in database
                </p>
              )}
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
