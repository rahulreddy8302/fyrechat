
import { auth } from './auth';

const BASE = import.meta.env.VITE_API_BASE;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> ?? {}),
  };
  const token = auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.headers.get('content-type')?.includes('application/json')
    ? res.json() as Promise<T>
    : (await res.text() as unknown as T);
}

export const api = {
  signup: (data: { username: string; email: string; password: string }) =>
    request<{ token: string }>('/api/auth/signup', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { usernameOrEmail: string; password: string }) =>
    request<{ token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  securePing: () => request<string>('/api/secure/ping'),
};