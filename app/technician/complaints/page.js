'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../../admin/admin.css';
import '../../badges.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');

export default function TechnicianComplaints() {
  const { ready, user, logout } = useRequireRole('technician');
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/complaints/assigned');
      setItems(data.complaints);
    } catch (err) { fail(err); }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const resolve = async (c) => {
    const resolution = prompt('What was done to fix the problem?');
    if (resolution === null) return;
    setMsg(null);
    try {
      await api.patch(`/complaints/${c._id}/resolve`, { resolution });
      setMsg({ type: 'ok', text: 'Complaint marked resolved' });
      load();
    } catch (err) { fail(err); }
  };

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content" style={{ maxWidth: 1100 }}>
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Complaints assigned to me</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">No complaints assigned to you.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Date</th><th>Villager</th><th>Address</th><th>System</th><th>Problem</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td>{fmt(c.createdAt)}</td>
                    <td>{c.user?.name}<br /><small>{c.user?.phone}</small></td>
                    <td className="wrap">
                      {c.user?.address || '-'}<br />
                      <small>{c.installation?.application?.village?.name}, {c.installation?.application?.village?.district}</small>
                    </td>
                    <td>{c.installation?.application?.product?.name}</td>
                    <td className="wrap">
                      {c.issue}
                      {c.resolution && <><br /><small>Fix: {c.resolution}</small></>}
                    </td>
                    <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                    <td>
                      {c.status === 'assigned' && (
                        <button className="btn sm" onClick={() => resolve(c)}>Mark resolved</button>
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
