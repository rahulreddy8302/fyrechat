// src/lib/stomp.ts
import { Client } from '@stomp/stompjs';
import type { IMessage } from '@stomp/stompjs';
import { auth } from './auth';

let client: Client | null = null;

export function getStomp() {
  if (client) return client;
  client = new Client({
    brokerURL: 'ws://localhost:8080/ws',
    connectHeaders: { Authorization: `Bearer ${auth.getToken()}` },
    reconnectDelay: 3000,
    debug: () => {}, // silence logs; set console.log to debug
  });
  return client;
}

export function activateStomp(onConnect: () => void, onDisconnect?: () => void) {
  const c = getStomp();
  c.onConnect = onConnect;
  c.onStompError = (f) => console.error('STOMP error', f.headers['message']);
  c.onWebSocketClose = () => onDisconnect && onDisconnect();
  c.activate();
}

export function subscribe(dest: string, cb: (msg: IMessage) => void) {
  return getStomp().subscribe(dest, cb);
}

export function publish(dest: string, body: any) {
  getStomp().publish({ destination: dest, body: JSON.stringify(body) });
}