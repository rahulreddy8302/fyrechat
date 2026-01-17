
import type { UserMini } from './users';


export type ConversationMini = { conversationId:number; otherUser: UserMini };

export const convApi = {
  list: async () => {
    const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/conversations`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('fyrechat.token')}` }
    });
    if(!res.ok) throw new Error(await res.text());
    return res.json() as Promise<ConversationMini[]>;
  }
};