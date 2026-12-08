'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin/admin.css';
import '../badges.css';

export default function MyApplications() {
  const { ready, user, logout } = useRequireRole('villager');
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/applications/my');
      setItems(data.applications);
    } catch (err) {
      setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });
    } finally { setLoaded(true); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const cancel = async (a) => {
    if (!confirm(`Cancel your application for ${a.product?.name}?`)) return;
    try {
      await api.delete(`/applications/${a._id}`);
      setMsg({ type: 'ok', text: 'Application cancelled' });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.response?.data?.message || 'Could not cancel' });
    }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content">
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>My applications</h1>
          </div>
          <Link href="/apply" className="btn" style={{ textDecoration: 'none' }}>New application</Link>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">You have not applied yet. Start with a new application.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Date</th><th>Product</th><th>Village</th><th>Status</th><th>Admin remarks</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a._id}>
                    <td>{new Date(a.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>{a.product?.name}</td>
                    <td>{a.village?.name}</td>
                    <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                    <td className="wrap">{a.remarks || '-'}</td>
                    <td>
                      {a.status === 'pending' && (
                        <button className="btn danger sm" onClick={() => cancel(a)}>Cancel</button>
                      )}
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
