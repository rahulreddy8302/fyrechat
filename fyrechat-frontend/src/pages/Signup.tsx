import { useState } from 'react';
import { api } from '../lib/api';
import { auth } from '../lib/auth';
import { Link, useNavigate } from 'react-router-dom';

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await api.signup(form);
      auth.setToken(res.token);
      nav('/chat');
    } catch (e: any) {
      setErr(e.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full grid place-items-center px-4">
      <div className="w-full max-w-xl rounded-3xl p-8 bg-white/5 border border-white/10 shadow-glass backdrop-blur-glass">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/10 grid place-items-center">🔥</div>
          <div>
            <div className="text-xl font-semibold">Create your Fyrechat</div>
            <div className="text-xs text-white/60">Start chatting in seconds</div>
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div>
            <label className="text-xs text-white/60">Username</label>
            <input
              className="mt-2 w-full rounded-2xl px-4 py-3 bg-black/30 border border-white/10 outline-none focus:border-blue-300/60 transition"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="rahul"
              required
            />
          </div>

          <div>
            <label className="text-xs text-white/60">Email</label>
            <input
              className="mt-2 w-full rounded-2xl px-4 py-3 bg-black/30 border border-white/10 outline-none focus:border-blue-300/60 transition"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="rahul@example.com"
              type="email"
              required
            />
          </div>

          <div>
            <label className="text-xs text-white/60">Password</label>
            <input
              className="mt-2 w-full rounded-2xl px-4 py-3 bg-black/30 border border-white/10 outline-none focus:border-blue-300/60 transition"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="min 6 chars"
              type="password"
              required
            />
          </div>

          {err && (
            <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-200">
              {err}
            </div>
          )}

          <button
            disabled={loading}
            className="rounded-2xl py-3 font-semibold bg-gradient-to-r from-blue-400 to-purple-400 text-black hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60"
          >
            {loading ? 'Creating…' : 'Create account'}
          </button>

          <div className="text-sm text-white/60">
            Have an account?{' '}
            <Link className="text-blue-200 hover:text-blue-100" to="/login">
              Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}