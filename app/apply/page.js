'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin/admin.css';
import '../badges.css';

const inr = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;

export default function Apply() {
  const { ready, user, logout } = useRequireRole('villager');
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [villages, setVillages] = useState([]);
  const [form, setForm] = useState({ product: '', village: '', householdMembers: '', monthlyUnits: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ready) return;
    Promise.all([api.get('/products'), api.get('/villages')])
      .then(([p, v]) => { setProducts(p.data.products); setVillages(v.data.villages); })
      .catch(() => setError('Could not load products and villages'));
  }, [ready]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const selected = products.find((p) => p._id === form.product);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/applications', {
        ...form,
        householdMembers: form.householdMembers ? Number(form.householdMembers) : undefined,
        monthlyUnits: form.monthlyUnits ? Number(form.monthlyUnits) : undefined,
      });
      router.push('/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
    } finally {
      setBusy(false);
    }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content" style={{ maxWidth: 680 }}>
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Apply for solar</h1>
          </div>
        </div>

        <section className="panel">
          <form onSubmit={onSubmit}>
            <div className="form-grid">
              <label className="wide">Solar product
                <select name="product" value={form.product} onChange={onChange} required>
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.capacityWatt} W){p.stock < 1 ? ' - out of stock' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wide">Your village
                <select name="village" value={form.village} onChange={onChange} required>
                  <option value="">Select your village</option>
                  {villages.map((v) => (
                    <option key={v._id} value={v._id}>{v.name}, {v.district}</option>
                  ))}
                </select>
              </label>
              <label>People in your household
                <input type="number" min="1" name="householdMembers" value={form.householdMembers} onChange={onChange} />
              </label>
              <label>Electricity used per month (units)
                <input type="number" min="0" name="monthlyUnits" value={form.monthlyUnits} onChange={onChange} />
              </label>
            </div>

            {selected && (
              <div className="price-box">
                Price: {inr(selected.price)}<br />
                Subsidy: {selected.subsidyPercent}% ({inr((selected.price * selected.subsidyPercent) / 100)})<br />
                You pay: <b>{inr(selected.price * (1 - selected.subsidyPercent / 100))}</b>
              </div>
            )}

            {error && <p className="error" role="alert" style={{ marginTop: 14 }}>{error}</p>}
            <div className="actions">
              <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit application'}</button>
            </div>
          </form>
        </section>
      </main>
    </AppShell>
  );
}
