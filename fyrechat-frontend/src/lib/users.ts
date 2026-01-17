// src/lib/users.ts
import { auth } from './auth';
const BASE = import.meta.env.VITE_API_BASE;
async function req<T>(p:string){ const r=await fetch(`${BASE}${p}`,{headers:{Authorization:`Bearer ${auth.getToken()}`}}); if(!r.ok) throw new Error(await r.text()); return r.json() as Promise<T>; }

export type Me = { id:number; username:string; email:string };
export type UserMini = { id:number; username:string; email:string };

export const usersApi = {
  me: () => req<Me>('/api/users/me'),
  search: (q:string) => req<UserMini[]>(`/api/users/search?q=${encodeURIComponent(q)}`),
};

