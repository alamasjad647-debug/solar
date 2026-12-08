'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';

const TYPES = {
  panel: 'Solar panel',
  street_light: 'Street light',
  water_pump: 'Water pump',
  lamp: 'Solar lamp',
};
const EMPTY = { name: '', type: 'panel', capacityWatt: '', price: '', subsidyPercent: 0, stock: 0, description: '' };
const LOW_STOCK = 5;

export default function Products() {
  const { ready, user, logout } = useRequireRole('admin');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/products', { params: { type: filter || undefined } });
      setItems(data.products);
    } catch (err) { fail(err); }
  }, [filter]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(EMPTY); setEditId(null); };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const payload = {
      ...form,
      capacityWatt: Number(form.capacityWatt),
      price: Number(form.price),
      subsidyPercent: Number(form.subsidyPercent || 0),
      stock: Number(form.stock || 0),
    };
    try {
      if (editId) await api.put(`/products/${editId}`, payload);
      else await api.post('/products', payload);
      setMsg({ type: 'ok', text: editId ? 'Product updated' : 'Product added' });
      reset();
      load();
    } catch (err) { fail(err); }
    finally { setBusy(false); }
  };

  const onEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name, type: p.type, capacityWatt: p.capacityWatt, price: p.price,
      subsidyPercent: p.subsidyPercent ?? 0, stock: p.stock ?? 0, description: p.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (p) => {
    if (!confirm(`Delete product "${p.name}"?`)) return;
    setMsg(null);
    try {
      await api.delete(`/products/${p._id}`);
      setMsg({ type: 'ok', text: 'Product deleted' });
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
            <h1>Products and stock</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <section className="panel">
          <h2>{editId ? 'Edit product' : 'Add a product'}</h2>
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label>Product name<input name="name" value={form.name} onChange={onChange} placeholder="2kW Rooftop Solar" required /></label>
              <label>Type
                <select name="type" value={form.type} onChange={onChange}>
                  {Object.entries(TYPES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                </select>
              </label>
              <label>Capacity (watt)<input type="number" min="0" name="capacityWatt" value={form.capacityWatt} onChange={onChange} required /></label>
              <label>Price (Rs)<input type="number" min="0" name="price" value={form.price} onChange={onChange} required /></label>
              <label>Subsidy (%)<input type="number" min="0" max="100" name="subsidyPercent" value={form.subsidyPercent} onChange={onChange} /></label>
              <label>Stock (units)<input type="number" min="0" name="stock" value={form.stock} onChange={onChange} /></label>
              <label className="wide">Description<textarea name="description" rows={2} value={form.description} onChange={onChange} /></label>
            </div>
            <div className="actions">
              <button className="btn" disabled={busy}>{editId ? 'Save changes' : 'Add product'}</button>
              {editId && <button type="button" className="btn plain" onClick={reset}>Cancel</button>}
            </div>
          </form>
        </section>

        <div className="toolbar">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by type">
            <option value="">All types</option>
            {Object.entries(TYPES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>

        <div className="table-wrap">
          {items.length === 0 ? (
            <p className="empty">No products found. Add one above.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Name</th><th>Type</th><th>Capacity</th><th>Price</th><th>Subsidy</th><th>Stock</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{TYPES[p.type] || p.type}</td>
                    <td>{p.capacityWatt} W</td>
                    <td>Rs {p.price.toLocaleString('en-IN')}</td>
                    <td>{p.subsidyPercent}%</td>
                    <td className={p.stock < LOW_STOCK ? 'low' : ''}>
                      {p.stock}{p.stock < LOW_STOCK ? ' (low)' : ''}
                    </td>
                    <td className="row-actions">
                      <button className="btn plain sm" onClick={() => onEdit(p)}>Edit</button>
                      <button className="btn danger sm" onClick={() => onDelete(p)}>Delete</button>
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
