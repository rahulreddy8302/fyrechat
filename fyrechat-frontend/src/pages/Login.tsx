// src/pages/Login.tsx
import { useState } from 'react';
import { api } from '../lib/api';
import { auth } from '../lib/auth';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ usernameOrEmail:'', password:'' });
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setLoading(true);
    try {
      const res = await api.login(form);
      auth.setToken(res.token);
      nav('/chat');
    } catch (e:any) { setErr(e.message); } finally { setLoading(false); }
  };

  return (
  <div style={{maxWidth:420, margin:'60px auto', fontFamily:'system-ui'}}>
    <h2>Fyrechat — Login</h2>
    <form onSubmit={submit}>
      <label>Username or Email</label>
      <input required value={form.usernameOrEmail} onChange={e=>setForm({...form, usernameOrEmail:e.target.value})}/>
      <label>Password</label>
      <input required type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
      {err && <p style={{color:'crimson'}}>{err}</p>}
      <button disabled={loading} type="submit">{loading?'Signing in...':'Login'}</button>
    </form>
    <p>No account? <Link to="/signup">Create one</Link></p>
    <style>{`
      input,button,label{display:block;width:100%;margin:8px 0;}
      button{padding:10px;border-radius:8px;border:1px solid #ccc;cursor:pointer}
      input{padding:10px;border-radius:8px;border:1px solid #ccc}
    `}</style>
  </div>);
}