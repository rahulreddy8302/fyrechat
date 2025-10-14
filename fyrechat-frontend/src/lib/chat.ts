// src/lib/chat.ts
import { auth } from './auth';
const BASE = import.meta.env.VITE_API_BASE;

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> ?? {}),
  };
  const token = auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export type MessageResp = {
  id: number;
  conversationId: number;
  senderId: number;
  toUserId: number;
  content: string;
  createdAtEpochMs: number;
  delivered: boolean;
  read: boolean;
};

export const chatApi = {
  send: (toUserId: number, content: string) =>
    req<MessageResp>('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ toUserId, content }),
    }),

  history: (conversationId: number, page = 0, size = 50, asc = true) =>
    req<MessageResp[]>(
      `/api/messages/history?conversationId=${conversationId}&page=${page}&size=${size}&asc=${asc}`
    ),
};