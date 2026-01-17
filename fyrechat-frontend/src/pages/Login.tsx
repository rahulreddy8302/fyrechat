import { useState } from 'react';
import { api } from '../lib/api';
import { auth } from '../lib/auth';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ usernameOrEmail: '', password: '' });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await api.login(form);
      auth.setToken(res.token);
      nav('/chat');
    } catch (e: any) {
      setErr(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full grid place-items-center px-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left marketing */}
        <div className="relative rounded-3xl p-8 overflow-hidden bg-white/5 border border-white/10 shadow-glass backdrop-blur-glass">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/10 grid place-items-center">
              🔥
            </div>
            <div>
              <div className="text-xl font-semibold">Fyrechat</div>
              <div className="text-xs text-white/60">1-to-1 chat • realtime • fast</div>
            </div>
          </div>

          <h1 className="mt-8 text-3xl font-semibold leading-tight">
            Conversations that feel <span className="text-orange-300">alive</span>.
          </h1>
          <p className="mt-3 text-white/70">
            Minimal friction. Instant delivery. Smooth UI. Built with Spring Boot + WebSockets.
          </p>

          <div className="mt-8 grid gap-3 text-sm text-white/70">
            <Feature text="JWT-secured realtime messaging" />
            <Feature text="Clean conversation list + search" />
            <Feature text="Modern glass UI built for portfolios" />
          </div>

          <div className="mt-10 text-xs text-white/50">
            Tip: Open two browser profiles and chat as two users.
          </div>
        </div>

        {/* Right form */}
        <div className="rounded-3xl p-8 bg-white/5 border border-white/10 shadow-glass backdrop-blur-glass">
          <div className="text-sm text-white/70">Welcome back</div>
          <div className="text-2xl font-semibold mt-1">Login to Fyrechat</div>

          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div>
              <label className="text-xs text-white/60">Username or Email</label>
              <input
                className="mt-2 w-full rounded-2xl px-4 py-3 bg-black/30 border border-white/10 outline-none focus:border-orange-300/60 transition"
                value={form.usernameOrEmail}
                onChange={(e) => setForm({ ...form, usernameOrEmail: e.target.value })}
                placeholder="rahul or rahul@example.com"
                required
              />
            </div>

            <div>
              <label className="text-xs text-white/60">Password</label>
              <input
                className="mt-2 w-full rounded-2xl px-4 py-3 bg-black/30 border border-white/10 outline-none focus:border-orange-300/60 transition"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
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
              className="rounded-2xl py-3 font-semibold bg-gradient-to-r from-orange-400 to-rose-400 text-black hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Login'}
            </button>

            <div className="text-sm text-white/60">
              No account?{' '}
              <Link className="text-orange-200 hover:text-orange-100" to="/signup">
                Create one
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-xl bg-white/10 border border-white/10 grid place-items-center">✓</div>
      <div>{text}</div>
    </div>
  );
}