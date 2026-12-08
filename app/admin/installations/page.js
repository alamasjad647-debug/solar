'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin.css';
import '../../badges.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');
const LABEL = { assigned: 'assigned', in_progress: 'in progress', completed: 'completed' };

export default function AdminInstallations() {
  const { ready, user, logout } = useRequireRole('admin');
  const [approved, setApproved] = useState([]);
  const [techs, setTechs] = useState([]);
  const [insts, setInsts] = useState([]);
  const [pick, setPick] = useState({}); // applicationId -> { technician, installDate }
  const [msg, setMsg] = useState(null);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const [a, t, i] = await Promise.all([
        api.get('/applications', { params: { status: 'approved' } }),
        api.get('/users/technicians'),
        api.get('/installations'),
      ]);
      setApproved(a.data.applications);
      setTechs(t.data.technicians.filter((x) => x.isActive));
      setInsts(i.data.installations);
    } catch (err) { fail(err); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const assignedIds = new Set(insts.map((i) => i.application?._id));
  const waiting = approved.filter((a) => !assignedIds.has(a._id));

  const setField = (id, key, value) => setPick({ ...pick, [id]: { ...pick[id], [key]: value } });

  const assign = async (a) => {
    const p = pick[a._id] || {};
    if (!p.technician) return setMsg({ type: 'err', text: 'Select a technician first' });
    setMsg(null);
    try {
      await api.post('/installations', { application: a._id, technician: p.technician, installDate: p.installDate || undefined });
      setMsg({ type: 'ok', text: 'Technician assigned' });
      load();
    } catch (err) { fail(err); }
  };

  const remove = async (i) => {
    if (!confirm('Remove this assignment?')) return;
    setMsg(null);
    try {
      await api.delete(`/installations/${i._id}`);
      setMsg({ type: 'ok', text: 'Assignment removed' });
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
            <h1>Installations</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <section className="panel">
          <h2>Waiting for a technician ({waiting.length})</h2>
          {techs.length === 0 && (
            <p className="panel-note">No technicians yet. <Link href="/admin/technicians">Add a technician</Link> first.</p>
          )}
          {waiting.length === 0 ? (
            <p className="panel-note">All approved applications have a technician.</p>
          ) : (
            waiting.map((a) => (
              <div className="assign-row" key={a._id}>
                <div>
                  <b>{a.product?.name}</b><br />
                  <small>{a.user?.name} ({a.user?.phone}), {a.village?.name}, {a.village?.district}</small>
                </div>
                <label>Technician
                  <select value={pick[a._id]?.technician || ''} onChange={(e) => setField(a._id, 'technician', e.target.value)}>
                    <option value="">Select</option>
                    {techs.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                  </select>
                </label>
                <label>Planned date
                  <input type="date" value={pick[a._id]?.installDate || ''} onChange={(e) => setField(a._id, 'installDate', e.target.value)} />
                </label>
                <button className="btn sm" onClick={() => assign(a)}>Assign</button>
              </div>
            ))
          )}
        </section>

        <div className="table-wrap">
          {insts.length === 0 ? (
            <p className="empty">No installations assigned yet.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Villager</th><th>Village</th><th>Product</th><th>Technician</th><th>Date</th><th>Status</th><th>Technician notes</th><th></th></tr>
              </thead>
              <tbody>
                {insts.map((i) => (
                  <tr key={i._id}>
                    <td>{i.application?.user?.name}<br /><small>{i.application?.user?.phone}</small></td>
                    <td>{i.application?.village?.name}</td>
                    <td>{i.application?.product?.name}</td>
                    <td>{i.technician?.name}<br /><small>{i.technician?.phone}</small></td>
                    <td>
                      {i.status === 'completed' ? fmt(i.installDate) : i.installDate ? `Planned ${fmt(i.installDate)}` : '-'}
                      {i.warrantyTill && <><br /><small>Warranty till {fmt(i.warrantyTill)}</small></>}
                    </td>
                    <td><span className={`badge ${i.status}`}>{LABEL[i.status]}</span></td>
                    <td className="wrap">{i.notes || '-'}</td>
                    <td className="row-actions">
                      {i.status === 'assigned' && (
                        <button className="btn danger sm" onClick={() => remove(i)}>Remove</button>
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
