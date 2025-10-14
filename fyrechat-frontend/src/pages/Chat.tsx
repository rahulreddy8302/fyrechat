// src/pages/Chat.tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { chatApi } from '../lib/chat';
import type { MessageResp } from '../lib/chat';
import { activateStomp, subscribe } from '../lib/stomp';
import { auth } from '../lib/auth';
import { useNavigate } from 'react-router-dom';

type Conv = { id: number; title: string; toUserId: number };

export default function Chat() {
  const nav = useNavigate();
  const [connected, setConnected] = useState(false);
  const [convs, setConvs] = useState<Conv[]>(() => {
    const raw = localStorage.getItem('fyrechat.convs');
    return raw ? JSON.parse(raw) as Conv[] : [];
  });
  const [activeId, setActiveId] = useState<number | null>(convs[0]?.id ?? null);
  const [messages, setMessages] = useState<Record<number, MessageResp[]>>({});
  const [toUserIdInput, setToUserIdInput] = useState('');
  const [draft, setDraft] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  // Persist convs
  useEffect(() => {
    localStorage.setItem('fyrechat.convs', JSON.stringify(convs));
  }, [convs]);

  // Connect STOMP once
  useEffect(() => {
    activateStomp(
      () => setConnected(true),
      () => setConnected(false)
    );
  }, []);

  // Global inbox: messages sent TO me (and echoes)
  useEffect(() => {
    if (!connected) return;
    const sub = subscribe('/user/queue/messages', (frame) => {
      const m = JSON.parse(frame.body) as MessageResp;
      setMessages((prev) => {
        const list = prev[m.conversationId] ? [...prev[m.conversationId]] : [];
        list.push(m);
        return { ...prev, [m.conversationId]: list };
      });
      // Add conversation shell if new
      setConvs((prev) => {
        if (prev.some(c => c.id === m.conversationId)) return prev;
        return [{ id: m.conversationId, title: `Chat #${m.conversationId}`, toUserId: m.toUserId }, ...prev];
      });
    });
    return () => sub.unsubscribe();
  }, [connected]);

  // Subscribe/unsubscribe to the active conversation topic
  useEffect(() => {
    if (!connected || !activeId) return;
    const sub = subscribe(`/topic/conversations/${activeId}`, (frame) => {
      const m = JSON.parse(frame.body) as MessageResp;
      setMessages((prev) => {
        const list = prev[activeId] ? [...prev[activeId]] : [];
        list.push(m);
        return { ...prev, [activeId]: list };
      });
    });
    // fetch initial history once when switching
    chatApi.history(activeId, 0, 50, true)
      .then(data => setMessages(prev => ({ ...prev, [activeId]: data })))
      .catch(console.error);

    return () => sub.unsubscribe();
  }, [connected, activeId]);

  // Auto-scroll thread
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, activeId]);

  const activeMsgs = useMemo(() => (activeId ? (messages[activeId] ?? []) : []), [messages, activeId]);

  async function startConversationByFirstMessage() {
    const toId = Number(toUserIdInput);
    if (!toId || !draft.trim()) return;
    try {
      const sent = await chatApi.send(toId, draft.trim());
      setDraft('');
      // Ensure conversation added + active
      setConvs(prev => {
        if (prev.some(c => c.id === sent.conversationId)) return prev;
        return [{ id: sent.conversationId, title: `Chat #${sent.conversationId}`, toUserId: toId }, ...prev];
      });
      setActiveId(sent.conversationId);
    } catch (e: any) {
      alert(e.message);
    }
  }

  async function sendToActive() {
    if (!activeId || !draft.trim()) return;
    const conv = convs.find(c => c.id === activeId);
    if (!conv) return;
    try {
      const sent = await chatApi.send(conv.toUserId, draft.trim());
      setDraft('');
      // optimistic add (server broadcast arrives too)
      setMessages(prev => {
        const list = prev[activeId] ? [...prev[activeId]] : [];
        list.push(sent);
        return { ...prev, [activeId]: list };
      });
    } catch (e: any) {
      alert(e.message);
    }
  }

  return (
    <div style={{height:'100vh', display:'grid', gridTemplateRows:'56px 1fr', fontFamily:'system-ui'}}>
      {/* Header */}
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', borderBottom:'1px solid #eee'}}>
        <div><b>Fyrechat</b> {connected ? '🟢' : '🔴'}</div>
        <div>
          <button onClick={()=>{ auth.clear(); nav('/login'); }}>Logout</button>
        </div>
      </div>

      {/* Body */}
      <div style={{display:'grid', gridTemplateColumns:'280px 1fr'}}>
        {/* Sidebar */}
        <div style={{borderRight:'1px solid #eee', padding:12}}>
          <h4 style={{margin:'8px 0'}}>Start new</h4>
          <div style={{display:'grid', gap:8}}>
            <input
              placeholder="To User ID (e.g., 2)"
              value={toUserIdInput}
              onChange={e=>setToUserIdInput(e.target.value)}
            />
            <textarea
              rows={2}
              placeholder="First message…"
              value={draft}
              onChange={e=>setDraft(e.target.value)}
            />
            <button onClick={startConversationByFirstMessage}>Send & Start</button>
          </div>

          <h4 style={{margin:'16px 0 8px'}}>Conversations</h4>
          <div style={{display:'grid', gap:6}}>
            {convs.map(c => (
              <button key={c.id}
                onClick={()=>setActiveId(c.id)}
                style={{
                  textAlign:'left', padding:'10px', borderRadius:8, border:'1px solid #ddd',
                  background: c.id===activeId ? '#eef7ff' : '#fff'
                }}>
                {c.title}
                <div style={{fontSize:12, color:'#666'}}>toUserId: {c.toUserId}</div>
              </button>
            ))}
            {convs.length===0 && <div style={{color:'#777'}}>No conversations yet.</div>}
          </div>
        </div>

        {/* Thread */}
        <div style={{display:'grid', gridTemplateRows:'1fr auto'}}>
          <div ref={logRef} style={{padding:16, overflowY:'auto'}}>
            {activeId ? (
              activeMsgs.length ? activeMsgs.map(m => (
                <MsgBubble key={m.id} me={isMe(m)} msg={m}/>
              )) : <div style={{color:'#777'}}>No messages yet. Say hi 👋</div>
            ) : <div style={{color:'#777', padding:16}}>Pick or start a conversation.</div>}
          </div>

          {/* Composer */}
          <div style={{display:'flex', gap:8, padding:12, borderTop:'1px solid #eee'}}>
            <input
              style={{flex:1}}
              placeholder="Type a message…"
              value={draft}
              onChange={e=>setDraft(e.target.value)}
              onKeyDown={(e)=>{ if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); activeId ? sendToActive() : startConversationByFirstMessage(); } }}
            />
            <button onClick={()=> activeId ? sendToActive() : startConversationByFirstMessage()}>Send</button>
          </div>
        </div>
      </div>

      <style>{`
        input, textarea { border:1px solid #ccc; border-radius:8px; padding:10px; }
        button { border:1px solid #ccc; border-radius:8px; padding:10px 14px; cursor:pointer; }
      `}</style>
    </div>
  );
}

function MsgBubble({ me, msg }: { me:boolean; msg: MessageResp }) {
  return (
    <div style={{display:'flex', justifyContent: me?'flex-end':'flex-start', margin:'6px 0'}}>
      <div style={{
        maxWidth:'70%', padding:'10px 12px', borderRadius:12,
        background: me?'#DCFCE7':'#F1F5F9', border:'1px solid #e5e7eb'
      }}>
        <div style={{whiteSpace:'pre-wrap'}}>{msg.content}</div>
        <div style={{fontSize:11, color:'#666', marginTop:4}}>
          {new Date(msg.createdAtEpochMs).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

// naive: you can store your userId in localStorage when you expose /me
function isMe(m: MessageResp) {
  // Without /me endpoint, assume "if senderId != toUserId, it might be me" — better: implement /api/users/me.
  // For now, messages you just sent will render as "me" via optimistic append. When /me exists, replace logic.
  return false;
}