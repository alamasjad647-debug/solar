'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';

const EMPTY = { name: '', block: '', district: '', state: '', pincode: '', population: '', households: '' };
const num = (v) => (v === '' || v == null ? null : Number(v));

export default function Villages() {
  const { ready, user, logout } = useRequireRole('admin');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/villages', { params: { q } });
      setItems(data.villages);
    } catch (err) { fail(err); }
  }, [q]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(EMPTY); setEditId(null); };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const payload = { ...form, population: num(form.population), households: num(form.households) };
    try {
      if (editId) await api.put(`/villages/${editId}`, payload);
      else await api.post('/villages', payload);
      setMsg({ type: 'ok', text: editId ? 'Village updated' : 'Village added' });
      reset();
      load();
    } catch (err) { fail(err); }
    finally { setBusy(false); }
  };

  const onEdit = (v) => {
    setEditId(v._id);
    setForm({
      name: v.name || '', block: v.block || '', district: v.district || '', state: v.state || '',
      pincode: v.pincode || '', population: v.population ?? '', households: v.households ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (v) => {
    if (!confirm(`Delete village "${v.name}"?`)) return;
    setMsg(null);
    try {
      await api.delete(`/villages/${v._id}`);
      setMsg({ type: 'ok', text: 'Village deleted' });
      load();
    } catch (err) { fail(err); }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content">
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Villages</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <section className="panel">
          <h2>{editId ? 'Edit village' : 'Add a village'}</h2>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label>Village name<input name="name" value={form.name} onChange={onChange} required /></label>
              <label>Block<input name="block" value={form.block} onChange={onChange} /></label>
              <label>District<input name="district" value={form.district} onChange={onChange} required /></label>
              <label>State<input name="state" value={form.state} onChange={onChange} required /></label>
              <label>Pincode<input name="pincode" value={form.pincode} onChange={onChange} inputMode="numeric" maxLength={6} /></label>
              <label>Population<input type="number" min="0" name="population" value={form.population} onChange={onChange} /></label>
              <label>Households<input type="number" min="0" name="households" value={form.households} onChange={onChange} /></label>
            </div>
            <div className="actions">
              <button className="btn" disabled={busy}>{editId ? 'Save changes' : 'Add village'}</button>
              {editId && <button type="button" className="btn plain" onClick={reset}>Cancel</button>}
            </div>
          </form>
        </section>

        <div className="toolbar">
          <input placeholder="Search by village, block or district" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search villages" />
        </div>

        <div className="table-wrap">
          {items.length === 0 ? (
            <p className="empty">No villages yet. Add the first one above.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Village</th><th>Block</th><th>District</th><th>State</th><th>Population</th><th>Households</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((v) => (
                  <tr key={v._id}>
                    <td>{v.name}</td><td>{v.block || '-'}</td><td>{v.district}</td><td>{v.state}</td>
                    <td>{v.population ?? '-'}</td><td>{v.households ?? '-'}</td>
                    <td className="row-actions">
                      <button className="btn plain sm" onClick={() => onEdit(v)}>Edit</button>
                      <button className="btn danger sm" onClick={() => onDelete(v)}>Delete</button>
                    </td>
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
