'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../../admin/admin.css';
import '../../badges.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');
const LABEL = { assigned: 'assigned', in_progress: 'in progress', completed: 'completed' };

export default function TechnicianInstallations() {
  const { ready, user, logout } = useRequireRole('technician');
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/installations/my');
      setItems(data.installations);
    } catch (err) { fail(err); }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const update = async (i, status) => {
    let notes;
    if (status === 'completed') {
      notes = prompt('Installation notes (optional):');
      if (notes === null) return;
    }
    setMsg(null);
    try {
      await api.patch(`/installations/${i._id}`, { status, notes: notes || undefined });
      setMsg({ type: 'ok', text: status === 'completed' ? 'Installation completed' : 'Work started' });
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
            <h1>My installations</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">No installations assigned to you yet.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Villager</th><th>Address</th><th>Village</th><th>Product</th><th>Date</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i._id}>
                    <td>{i.application?.user?.name}<br /><small>{i.application?.user?.phone}</small></td>
                    <td className="wrap">{i.application?.user?.address || '-'}</td>
                    <td>{i.application?.village?.name}<br /><small>{i.application?.village?.district}</small></td>
                    <td>{i.application?.product?.name}<br /><small>{i.application?.product?.capacityWatt} W</small></td>
                    <td>
                      {i.status === 'completed' ? fmt(i.installDate) : i.installDate ? `Planned ${fmt(i.installDate)}` : '-'}
                      {i.warrantyTill && <><br /><small>Warranty till {fmt(i.warrantyTill)}</small></>}
                    </td>
                    <td><span className={`badge ${i.status}`}>{LABEL[i.status]}</span></td>
                    <td className="row-actions">
                      {i.status === 'assigned' && (
                        <button className="btn sm" onClick={() => update(i, 'in_progress')}>Start work</button>
                      )}
                      {i.status === 'in_progress' && (
                        <button className="btn sm" onClick={() => update(i, 'completed')}>Mark completed</button>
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
