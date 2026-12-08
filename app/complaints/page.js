'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin/admin.css';
import '../badges.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');

export default function VillagerComplaints() {
  const { ready, user, logout } = useRequireRole('villager');
  const [systems, setSystems] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ installation: '', issue: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const fail = (err) => setMsg({ type: 'err', text: err.response?.data?.message || 'Could not reach the server' });

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([api.get('/complaints/eligible'), api.get('/complaints/my')]);
      setSystems(s.data.installations);
      setItems(c.data.complaints);
    } catch (err) { fail(err); }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => { if (ready) load(); }, [ready, load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      await api.post('/complaints', form);
      setMsg({ type: 'ok', text: 'Complaint submitted. The admin will assign a technician.' });
      setForm({ installation: '', issue: '' });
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
            <h1>Report a problem</h1>
          </div>
        </div>

        {msg && <p className={`msg ${msg.type}`} role="status">{msg.text}</p>}

        <section className="panel">
          <h2>New complaint</h2>
          {loaded && systems.length === 0 ? (
            <p className="panel-note">You can report a problem once a solar system has been installed at your home.</p>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <label className="wide">Installed system
                  <select name="installation" value={form.installation} onChange={onChange} required>
                    <option value="">Select the system</option>
                    {systems.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.application?.product?.name} (installed {fmt(s.installDate)})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wide">What is the problem?
                  <textarea name="issue" rows={3} value={form.issue} onChange={onChange} required minLength={5}
                    placeholder="Example: Battery is not charging since two days" />
                </label>
              </div>
              <div className="actions">
                <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit complaint'}</button>
              </div>
            </form>
          )}
        </section>

        <div className="table-wrap">
          {loaded && items.length === 0 ? (
            <p className="empty">You have not reported any problems.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Date</th><th>System</th><th>Problem</th><th>Status</th><th>Technician</th><th>Resolution</th></tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id}>
                    <td>{fmt(c.createdAt)}</td>
                    <td>{c.installation?.application?.product?.name}</td>
                    <td className="wrap">{c.issue}</td>
                    <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                    <td>{c.technician ? <>{c.technician.name}<br /><small>{c.technician.phone}</small></> : '-'}</td>
                    <td className="wrap">{c.resolution || '-'}</td>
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
