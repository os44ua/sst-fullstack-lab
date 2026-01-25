'use client';

import { useEffect, useState } from 'react';

// 1. Updated the User interface: id is now a string
interface User {
  id: string;
  name: string | null;
}

export default function Home() {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const [issubmitting, setIsSubmitting] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${apiUrl}/users`);
      const data = await response.json();
      setAllUsers(data);
    } catch (e) {
      console.error('Failed to fetch users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsSubmitting(true);
    try {
      await fetch(`${apiUrl}/users`, {
        method: 'POST',
        body: JSON.stringify({ name: newName }),
        headers: { 'Content-Type': 'application/json' },
      });
      setNewName('');
      await fetchUsers();
    } catch (e) {
      console.error('Error adding user:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Updated delete function: id is a string
  const deleteUser = async (id: string) => {
    try {
      await fetch(`${apiUrl}/users/${id}`, { method: 'DELETE' });
      await fetchUsers();
    } catch (e) {
      console.error('Error deleting user:', e);
    }
  };

  // 3. Updated edit function: id is a string
  const editUser = async (id: string, oldName: string) => {
    const name = prompt('Enter new name:', oldName);
    if (!name || name === oldName) return;
    try {
      await fetch(`${apiUrl}/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name }),
      });
      await fetchUsers();
    } catch (e) {
      console.error('Error updating user:', e);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
        <div className="bg-emerald-500 p-6 text-white">
          <h1 className="text-2xl font-bold">Pro Dashboard</h1>
          <p className="text-emerald-50 text-sm">SST Fullstack Lab</p>
        </div>

        <form onSubmit={addUser} className="p-6 border-b border-emerald-50">
          <label className="block text-sm font-medium text-slate-600 mb-2">
            Add New User
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter name..."
              className="flex-1 px-4 py-2 rounded-lg border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-slate-700"
            />
            <button
              type="submit"
              disabled={issubmitting}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {issubmitting ? '...' : 'Add'}
            </button>
          </div>
        </form>

        <div className="p-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Active Users
          </h2>
          {loading ? (
            <div className="flex justify-center py-4 text-emerald-500">
              Loading...
            </div>
          ) : (
            <ul className="space-y-3">
              {allUsers.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-100"
                >
                  <div className="flex items-center text-emerald-900 font-medium">
                    <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center mr-3 text-emerald-700 text-xs">
                      {u.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    {u.name || 'Unnamed User'}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => editUser(u.id, u.name || '')}
                      className="text-emerald-600 hover:text-emerald-800 text-xs font-bold uppercase transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteUser(u.id)}
                      className="text-red-400 hover:text-red-600 text-xs font-bold uppercase transition-colors"
                    >
                      Del
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
