import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/auth';
import { chatApi } from '../lib/chat';
import type { MessageResp } from '../lib/chat';
import { usersApi } from '../lib/users';
import type { Me, UserMini } from '../lib/users';
import { convApi } from '../lib/conversations';
import { activateStomp, subscribe } from '../lib/stomp';

type Conv = { id: number; other: UserMini };

export default function Chat() {
  const nav = useNavigate();

  const [me, setMe] = useState<Me | null>(null);
  const [connected, setConnected] = useState(false);

  const [convs, setConvs] = useState<Conv[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);

  const [messages, setMessages] = useState<Record<number, MessageResp[]>>({});
  const [draft, setDraft] = useState('');

  // search
  const [userQuery, setUserQuery] = useState('');
  const [results, setResults] = useState<UserMini[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserMini | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  const activeMsgs = useMemo(() => (activeId ? messages[activeId] ?? [] : []), [messages, activeId]);
  const activeConv = useMemo(() => convs.find(c => c.id === activeId) ?? null, [convs, activeId]);

  // Load me + conversations
  useEffect(() => {
    (async () => {
      const m = await usersApi.me();
      setMe(m);

      const list = await convApi.list();
      const mapped = list.map(c => ({ id: c.conversationId, other: c.otherUser }));
      setConvs(mapped);
      setActiveId(mapped[0]?.id ?? null);
    })().catch((e) => {
      console.error(e);
      // if token invalid, bounce
      auth.clear();
      nav('/login');
    });
  }, [nav]);

  // STOMP connect
  useEffect(() => {
    activateStomp(
      () => setConnected(true),
      () => setConnected(false)
    );
  }, []);

  // global inbox
  useEffect(() => {
    if (!connected) return;
    const sub = subscribe('/user/queue/messages', (frame) => {
      const m = JSON.parse(frame.body) as MessageResp;

      setMessages(prev => {
        const list = prev[m.conversationId] ? [...prev[m.conversationId]] : [];
        list.push(m);
        return { ...prev, [m.conversationId]: list };
      });

      // if conversation not known, refresh conversations once
      setConvs(prev => {
        if (prev.some(c => c.id === m.conversationId)) return prev;
        convApi.list().then(list => {
          setConvs(list.map(c => ({ id: c.conversationId, other: c.otherUser })));
        }).catch(console.error);
        return prev;
      });
    });

    return () => sub.unsubscribe();
  }, [connected]);

  // subscribe active conversation + load history
  useEffect(() => {
    if (!connected || !activeId) return;

    const sub = subscribe(`/topic/conversations/${activeId}`, (frame) => {
      const m = JSON.parse(frame.body) as MessageResp;
      setMessages(prev => {
        const list = prev[activeId] ? [...prev[activeId]] : [];
        list.push(m);
        return { ...prev, [activeId]: list };
      });
    });

    chatApi.history(activeId, 0, 50, true)
      .then(data => setMessages(prev => ({ ...prev, [activeId]: data })))
      .catch(console.error);

    return () => sub.unsubscribe();
  }, [connected, activeId]);

  // scroll down on new messages
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeMsgs.length]);

  // search users
  useEffect(() => {
    const q = userQuery.trim();
    if (!q) { setResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const r = await usersApi.search(q);
        setResults(r.filter(u => u.id !== me?.id));
      } catch (e) {
        console.error(e);
        setResults([]);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [userQuery, me?.id]);

  async function startConversation() {
    if (!selectedUser || !draft.trim()) return;
    const sent = await chatApi.send(selectedUser.id, draft.trim());
    setDraft('');

    const conv: Conv = { id: sent.conversationId, other: selectedUser };
    setConvs(prev => prev.some(c => c.id === conv.id) ? prev : [conv, ...prev]);
    setActiveId(sent.conversationId);
    setSelectedUser(null);
    setUserQuery('');
    setResults([]);
  }

  async function sendToActive() {
    if (!activeId || !draft.trim() || !activeConv) return;
    const sent = await chatApi.send(activeConv.other.id, draft.trim());
    setDraft('');

    // optimistic
    setMessages(prev => {
      const list = prev[activeId] ? [...prev[activeId]] : [];
      list.push(sent);
      return { ...prev, [activeId]: list };
    });
  }

  const canStart = !!selectedUser && !!draft.trim();

  return (
    <div className="h-full">
      <div className="h-full grid grid-rows-[72px_1fr]">
        {/* Top bar */}
        <div className="px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/10 grid place-items-center shadow-glass">
              🔥
            </div>
            <div>
              <div className="text-lg font-semibold flex items-center gap-2">
                Fyrechat
                <span className={`text-xs px-2 py-1 rounded-full border ${connected ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200' : 'border-red-400/30 bg-red-400/10 text-red-200'}`}>
                  {connected ? 'LIVE' : 'OFFLINE'}
                </span>
              </div>
              <div className="text-xs text-white/60">
                {me ? `Signed in as ${me.username}` : 'Loading…'}
              </div>
            </div>
          </div>

          <button
            className="px-4 py-2 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/15 transition"
            onClick={() => { auth.clear(); nav('/login'); }}
          >
            Logout
          </button>
        </div>

        {/* Body */}
        <div className="px-4 pb-4">
          <div className="h-full grid grid-cols-[340px_1fr] gap-4">
            {/* Sidebar */}
            <div className="rounded-3xl bg-white/5 border border-white/10 shadow-glass backdrop-blur-glass overflow-hidden">
              <div className="p-5 border-b border-white/10">
                <div className="text-sm text-white/70">Start new</div>

                <div className="mt-3 relative">
                  <input
                    className="w-full rounded-2xl px-4 py-3 bg-black/35 border border-white/10 outline-none focus:border-orange-300/60 transition"
                    placeholder="Search username or email…"
                    value={userQuery}
                    onChange={(e) => { setUserQuery(e.target.value); setSelectedUser(null); }}
                  />

                  {results.length > 0 && (
                    <div className="absolute z-20 mt-2 w-full rounded-2xl bg-black/60 border border-white/10 backdrop-blur-glass shadow-glass overflow-hidden">
                      {results.slice(0, 8).map(u => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => { setSelectedUser(u); setUserQuery(u.username); setResults([]); }}
                          className="w-full text-left px-4 py-3 hover:bg-white/10 transition flex items-center justify-between"
                        >
                          <div>
                            <div className="font-semibold">{u.username}</div>
                            <div className="text-xs text-white/60">{u.email}</div>
                          </div>
                          <div className="text-xs text-white/40">Select</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <textarea
                  className="mt-3 w-full rounded-2xl px-4 py-3 bg-black/35 border border-white/10 outline-none focus:border-orange-300/60 transition resize-none"
                  rows={2}
                  placeholder={selectedUser ? `Message to ${selectedUser.username}…` : 'Pick a user to start…'}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />

                <button
                  type="button"
                  disabled={!canStart}
                  onClick={startConversation}
                  className="mt-3 w-full rounded-2xl py-3 font-semibold bg-gradient-to-r from-orange-400 to-rose-400 text-black hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50"
                >
                  Send & Start
                </button>

                {!selectedUser && <div className="mt-2 text-xs text-white/40">Select a user from the dropdown</div>}
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-white/70">Conversations</div>
                  <div className="text-xs text-white/40">{convs.length}</div>
                </div>

                <div className="mt-3 grid gap-2 max-h-[calc(100vh-290px)] overflow-auto pr-1">
                  {convs.length === 0 && (
                    <div className="text-sm text-white/50">
                      No conversations yet. Start one ✨
                    </div>
                  )}

                  {convs.map(c => {
                    const active = c.id === activeId;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setActiveId(c.id)}
                        className={`w-full text-left rounded-2xl px-4 py-3 border transition ${
                          active
                            ? 'bg-white/10 border-white/20'
                            : 'bg-black/20 border-white/10 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-semibold">{c.other.username}</div>
                          <div className="text-xs text-white/40">#{c.id}</div>
                        </div>
                        <div className="text-xs text-white/60">{c.other.email}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Chat area */}
            <div className="rounded-3xl bg-white/5 border border-white/10 shadow-glass backdrop-blur-glass overflow-hidden grid grid-rows-[72px_1fr_84px]">
              {/* Chat header */}
              <div className="px-6 flex items-center justify-between border-b border-white/10">
                {activeConv ? (
                  <div className="flex items-center gap-3">
                    <Avatar name={activeConv.other.username} />
                    <div>
                      <div className="font-semibold">{activeConv.other.username}</div>
                      <div className="text-xs text-white/60">{activeConv.other.email}</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-white/60">Pick or start a conversation.</div>
                )}
              </div>

              {/* Messages */}
              <div ref={listRef} className="p-6 overflow-auto">
                {!activeConv ? (
                  <EmptyState />
                ) : (
                  <div className="grid gap-2">
                    {activeMsgs.map(m => (
                      <Bubble
                        key={m.id}
                        me={me?.id != null && m.senderId === me.id}
                        text={m.content}
                        time={new Date(m.createdAtEpochMs).toLocaleTimeString()}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Composer */}
              <div className="px-4 py-4 border-t border-white/10">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <div className="rounded-2xl bg-black/35 border border-white/10 focus-within:border-blue-300/60 transition px-4 py-3">
                      <textarea
                        className="w-full bg-transparent outline-none resize-none text-white placeholder:text-white/40"
                        rows={2}
                        placeholder={activeConv ? `Message ${activeConv.other.username}…` : 'Select a conversation first…'}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            activeConv ? sendToActive() : startConversation();
                          }
                        }}
                        disabled={!activeConv && !selectedUser}
                      />
                    </div>
                    <div className="mt-2 text-xs text-white/40">
                      Enter = send • Shift+Enter = new line
                    </div>
                  </div>

                  <button
                    className="h-[56px] px-6 rounded-2xl font-semibold bg-gradient-to-r from-blue-400 to-purple-400 text-black hover:opacity-95 active:scale-[0.99] transition disabled:opacity-50"
                    disabled={!draft.trim() || (!activeConv && !selectedUser)}
                    onClick={() => activeConv ? sendToActive() : startConversation()}
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-400/30 to-blue-400/30 border border-white/10 grid place-items-center shadow-glass">
      <span className="font-bold">{initials}</span>
    </div>
  );
}

function Bubble({ me, text, time }: { me: boolean; text: string; time: string }) {
  return (
    <div className={`flex ${me ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[72%] rounded-3xl px-4 py-3 border shadow-glass ${
        me
          ? 'bg-gradient-to-r from-emerald-400/20 to-teal-400/10 border-emerald-400/20'
          : 'bg-white/5 border-white/10'
      }`}>
        <div className="whitespace-pre-wrap leading-relaxed">{text}</div>
        <div className="mt-2 text-[11px] text-white/45">{time}</div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="h-full grid place-items-center text-center">
      <div className="max-w-md">
        <div className="text-3xl">✨</div>
        <div className="mt-3 text-xl font-semibold">Start a vibe.</div>
        <div className="mt-2 text-white/60">
          Search someone on the left, send the first message, and watch it go realtime.
        </div>
      </div>
    </div>
  );
}