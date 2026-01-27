'use client';

import { useEffect, useState } from 'react';
import { authClient } from '../lib/auth-client';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export default function Home() {
  const { data: session } = authClient.useSession();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [customers, setCustomers] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- AI CHAT STATE (non-streaming) ---
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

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

  // 2. Добавление / Обновление клиента
  const saveCustomer = async () => {
    if (!newName || !apiUrl) return;
    setIsLoading(true);

    const isEdit = !!editingId;
    const url = isEdit
      ? `${apiUrl}/customers/${editingId}`
      : `${apiUrl}/customers`;
    const method = isEdit ? 'PATCH' : 'POST';

    await fetch(url, {
      method,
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

  // 3. Удаление клиента
  const deleteCustomer = async (id: string) => {
    if (!confirm('Are you sure?') || !apiUrl) return;
    await fetch(`${apiUrl}/customers/${id}`, { method: 'DELETE' });
    await fetchCustomers();
  };

  // --- AI MESSAGE SEND ---
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setAiLoading(true);

    // Добавляем пустое сообщение от AI, которое будем наполнять
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: userMessage }],
        }),
      });

      if (!res.ok) throw new Error('Failed to fetch AI');
      if (!res.body) return;

      // Читаем поток (ReadableStream)
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullText = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunk = decoder.decode(value);
        fullText += chunk;

        // Обновляем UI на каждом кусочке текста
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1].content = fullText;
          return updated;
        });
      }
    } catch (err) {
      console.error('AI error', err);
    } finally {
      setAiLoading(false);
    }
  };
  //---------------------------------

  const signIn = async () =>
    await authClient.signIn.social({ provider: 'github' });
  const signOut = async () => await authClient.signOut();

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
        {/* Header */}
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
                className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-600 disabled:opacity-50"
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
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border"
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
                      className="text-emerald-600 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCustomer(c.id)}
                      className="text-red-400 text-xs"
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

            {/* --- AI Assistant --- */}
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

                {messages.map((m, idx) => (
                  <div
                    key={idx}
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

                {aiLoading && (
                  <p className="text-slate-500 italic">Gemini is thinking…</p>
                )}
              </div>

              <form onSubmit={sendMessage} className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                />
                <button
                  type="submit"
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-black"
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
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold"
            >
              Sign in with GitHub
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
