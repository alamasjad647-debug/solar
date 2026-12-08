'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';
import '../../badges.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');

export default function AdminComplaints() {
  const { ready, user, logout } = useRequireRole('admin');
  const [items, setItems] = useState([]);
  const [techs, setTechs] = useState([]);
  const [filter, setFilter] = useState('');
  const [pick, setPick] = useState({});
  const [msg, setMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const [c, t] = await Promise.all([
        api.get('/complaints', { params: { status: filter || undefined } }),
        api.get('/users/technicians'),
      ]);
      setItems(c.data.complaints);
      setTechs(t.data.technicians.filter((x) => x.isActive));
    } catch (err) { fail(err); }
    finally { setLoaded(true); }
  }, [filter]);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const assign = async (c) => {
    const technician = pick[c._id];
    if (!technician) return setMsg({ type: 'err', text: 'Select a technician first' });
    setMsg(null);
    try {
      await api.patch(`/complaints/${c._id}/assign`, { technician });
      setMsg({ type: 'ok', text: 'Technician assigned' });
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
            <h1>Complaints</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <div className="toolbar">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="open">open</option>
            <option value="assigned">assigned</option>
            <option value="resolved">resolved</option>
          </select>
        </div>

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">No complaints found.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Date</th><th>Villager</th><th>Village</th><th>System</th><th>Problem</th><th>Status</th><th>Technician</th><th>Action</th></tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td>{fmt(c.createdAt)}</td>
                    <td>{c.user?.name}<br /><small>{c.user?.phone}</small></td>
                    <td>{c.installation?.application?.village?.name}</td>
                    <td>{c.installation?.application?.product?.name}</td>
                    <td className="wrap">
                      {c.issue}
                      {c.resolution && <><br /><small>Fix: {c.resolution}</small></>}
                    </td>
                    <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                    <td>{c.technician?.name || '-'}</td>
                    <td>
                      {c.status !== 'resolved' && (
                        <div className="inline-assign">
                          <select aria-label="Technician" value={pick[c._id] || ''}
                            onChange={(e) => setPick({ ...pick, [c._id]: e.target.value })}>
                            <option value="">Technician</option>
                            {techs.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                          </select>
                          <button className="btn sm" onClick={() => assign(c)}>
                            {c.status === 'assigned' ? 'Reassign' : 'Assign'}
                          </button>
                        </div>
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
