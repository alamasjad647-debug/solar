'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';
import '../../badges.css';

const STATUSES = ['pending', 'approved', 'rejected', 'installed'];

export default function AdminApplications() {
  const { ready, user, logout } = useRequireRole('admin');
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [msg, setMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/applications', { params: { status: filter || undefined } });
      setItems(data.applications);
    } catch (err) { fail(err); }
    finally { setLoaded(true); }
  }, [filter]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const change = async (a, status) => {
    let remarks;
    if (status === 'rejected') {
      remarks = prompt('Reason for rejection (shown to the villager):');
      if (remarks === null) return;
    }
    setMsg(null);
    try {
      await api.patch(`/applications/${a._id}/status`, { status, remarks });
      setMsg({ type: 'ok', text: `Application ${status}` });
      load();
    } catch (err) { fail(err); }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content" style={{ maxWidth: 1200 }}>
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Applications</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <div className="toolbar">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">No {filter || ''} applications.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th><th>Villager</th><th>Village</th><th>Product</th><th>Stock</th>
                  <th>Household</th><th>Units/mo</th><th>Status</th><th>Remarks</th><th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <tr key={a._id}>
                    <td>{new Date(a.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>{a.user?.name}<br /><small>{a.user?.phone}</small></td>
                    <td>{a.village?.name}<br /><small>{a.village?.district}</small></td>
                    <td>{a.product?.name}</td>
                    <td className={a.product?.stock < 1 ? 'low' : ''}>{a.product?.stock}</td>
                    <td>{a.householdMembers ?? '-'}</td>
                    <td>{a.monthlyUnits ?? '-'}</td>
                    <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                    <td className="wrap">{a.remarks || '-'}</td>
                    <td className="row-actions">
                      {a.status === 'pending' && (
                        <button className="btn sm" onClick={() => change(a, 'approved')}>Approve</button>
                      )}
                      {a.status === 'approved' && (
                        <Link href="/admin/installations" className="btn sm" style={{ textDecoration: 'none' }}>
                          Assign technician
                        </Link>
                      )}
                      {(a.status === 'pending' || a.status === 'approved') && (
                        <button className="btn danger sm" onClick={() => change(a, 'rejected')}>Reject</button>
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
