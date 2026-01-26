'use client';

import { useEffect, useState } from 'react';
import { authClient } from '../lib/auth-client';
// @ts-ignore
import { useChat } from 'ai/react'; // Добавили AI SDK

export default function Home() {
  const { data: session } = authClient.useSession();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [customers, setCustomers] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- Инициализация AI чата ---
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: `${apiUrl}/chat`,
  });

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

  const signIn = async () =>
    await authClient.signIn.social({ provider: 'github' });
  const signOut = async () => await authClient.signOut();

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
        {/* Шапка профиля */}
        <div className="bg-emerald-500 p-6 text-white text-center">
          <h1 className="text-2xl font-bold italic">Pro CRM + AI</h1>
          {session ? (
            <div className="mt-2 text-emerald-50 text-sm">
              Welcome, {session.user.name}!
              <button
                onClick={signOut}
                className="ml-2 underline opacity-70 hover:opacity-100"
              >
                Logout
              </button>
            </div>
          ) : (
            <p className="text-emerald-50 text-sm">
              Please sign in to manage customers
            </p>
          )}
        </div>

        {session ? (
          <div className="p-6">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">
              Customer Management
            </h2>

            {/* Форма CRUD */}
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
                  className="text-slate-400 text-xs px-1"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Список клиентов */}
            <div className="space-y-3 mb-8">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-emerald-200 transition-colors"
                >
                  <div>
                    <div className="font-medium text-slate-700">{c.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">
                      {c.email}
                    </div>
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
                <p className="text-center text-slate-300 text-xs py-4 italic">
                  Database is empty
                </p>
              )}
            </div>

            {/* --- НОВАЯ СЕКЦИЯ: AI Assistant --- */}
            <div className="border-t border-slate-100 pt-6 mt-6">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                AI Business Agent
              </h3>

              <div className="bg-slate-900 rounded-xl p-4 h-52 overflow-y-auto mb-4 text-xs flex flex-col gap-3 shadow-inner">
                {messages.length === 0 && (
                  <p className="text-slate-500 italic text-center mt-10">
                    Ask Gemini anything about your business...
                  </p>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[90%] rounded-lg p-2 ${
                      m.role === 'user'
                        ? 'bg-emerald-600 text-white self-end rounded-br-none'
                        : 'bg-slate-800 text-slate-200 self-start rounded-bl-none'
                    }`}
                  >
                    <div className="text-[8px] opacity-40 mb-1 font-bold uppercase">
                      {m.role === 'user' ? 'Me' : 'Gemini'}
                    </div>
                    {m.content}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type your question..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                />
                <button
                  type="submit"
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black transition-colors"
                >
                  Ask
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="p-10 text-center">
            <button
              onClick={signIn}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200"
            >
              Sign in with GitHub
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
