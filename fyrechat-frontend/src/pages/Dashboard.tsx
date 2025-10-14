// src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { auth } from '../lib/auth';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const nav = useNavigate();
  const [pong, setPong] = useState<string>('');

  useEffect(() => {
    api.securePing().then(setPong).catch(err => setPong('Error: ' + err.message));
  }, []);

  return (
    <div style={{maxWidth:720, margin:'40px auto', fontFamily:'system-ui'}}>
      <h2>Welcome to Fyrechat 👋</h2>
      <p>Secure ping: <b>{pong}</b></p>
      <button onClick={()=>{ auth.clear(); nav('/login'); }}>Logout</button>
      <style>{`button{padding:10px;border-radius:8px;border:1px solid #ccc;cursor:pointer}`}</style>
    </div>
  );
}