'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';
import '../../badges.css';

const EMPTY = { name: '', phone: '', email: '', password: '' };

export default function Technicians() {
  const { ready, user, logout } = useRequireRole('admin');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/users/technicians');
      setItems(data.technicians);
    } catch (err) { fail(err); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      await api.post('/users/technicians', form);
      setMsg({ type: 'ok', text: 'Technician account created. Share the phone number and password with them.' });
      setForm(EMPTY);
      load();
    } catch (err) { fail(err); }
    finally { setBusy(false); }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content">
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Technicians</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <section className="panel">
          <h2>Add a technician</h2>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label>Full name<input name="name" value={form.name} onChange={onChange} required /></label>
              <label>Mobile number<input name="phone" value={form.phone} onChange={onChange} inputMode="numeric" maxLength={10} required /></label>
              <label>Email (optional)<input type="email" name="email" value={form.email} onChange={onChange} /></label>
              <label>Password<input type="password" name="password" value={form.password} onChange={onChange} minLength={6} required /></label>
            </div>
            <div className="actions">
              <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Create technician'}</button>
            </div>
          </form>
        </section>

        <div className="table-wrap">
          {items.length === 0 ? (
            <p className="empty">No technicians yet. Create the first one above.</p>
          ) : (
            <table>
              <thead><tr><th>Name</th><th>Mobile</th><th>Email</th><th>Status</th></tr></thead>
              <tbody>
                {items.map((t) => (
                  <tr key={t._id}>
                    <td>{t.name}</td><td>{t.phone}</td><td>{t.email || '-'}</td>
                    <td><span className={`badge ${t.isActive ? 'completed' : 'rejected'}`}>{t.isActive ? 'active' : 'disabled'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </AppShell>
  );
}
