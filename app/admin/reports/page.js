'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import { Donut, BarList, ColumnChart } from '@/components/charts';
import '../admin.css';
import '../../badges.css';
import './reports.css';

const TYPE_LABEL = { panel: 'Solar panel', street_light: 'Street light', water_pump: 'Water pump', lamp: 'Solar lamp' };
const kw = (n) => Number(n.toFixed(2));

export default function Reports() {
  const { ready, user, logout } = useRequireRole('admin');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    api.get('/reports/summary')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not reach the server'));
  }, [ready]);

  if (!ready) return <p className="center-msg">Loading...</p>;

  const t = data?.totals;
  const cards = t && [
    [`${kw(t.installedKw)} kW`, 'Total installed capacity'],
    [t.installedSystems, 'Systems installed'],
    [`${t.villagesCovered} of ${t.villages}`, 'Villages covered'],
    [t.pendingApplications, 'Pending applications'],
    [t.unresolvedComplaints, 'Unresolved complaints'],
    [t.lowStock, 'Products low on stock'],
  ];

  return (
    <AppShell user={user} logout={logout}>
      <main className="content" style={{ maxWidth: 1150 }}>
        <div className="page-head">
          <div>
            <Link href="/home" className="back no-print">Back to home</Link>
            <h1>Reports</h1>
          </div>
          <button className="btn plain no-print" onClick={() => window.print()}>Print report</button>
        </div>

        {error && <p className="msg err" role="alert">{error}</p>}
        {!data && !error && <p className="chart-empty">Loading report...</p>}

        {data && (
          <>
            <section className="stats">
              {cards.map(([value, label]) => (
                <div className="stat" key={label}><b>{value}</b><span>{label}</span></div>
              ))}
            </section>

            <section className="charts">
              <div className="panel">
                <h2>Applications by status</h2>
                <Donut data={[
                  { label: 'Pending', value: data.applicationsByStatus.pending, color: '#e2991a' },
                  { label: 'Approved', value: data.applicationsByStatus.approved, color: '#2c6fa8' },
                  { label: 'Installed', value: data.applicationsByStatus.installed, color: '#2e7d32' },
                  { label: 'Rejected', value: data.applicationsByStatus.rejected, color: '#b3261e' },
                ]} />
              </div>

              <div className="panel">
                <h2>Complaints by status</h2>
                <Donut data={[
                  { label: 'Open', value: data.complaintsByStatus.open, color: '#b3261e' },
                  { label: 'Assigned', value: data.complaintsByStatus.assigned, color: '#2c6fa8' },
                  { label: 'Resolved', value: data.complaintsByStatus.resolved, color: '#2e7d32' },
                ]} />
              </div>

              <div className="panel">
                <h2>Installed capacity by village (kW)</h2>
                <BarList unit=" kW" data={data.byVillage.filter((v) => v.kw > 0).slice(0, 8)
                  .map((v) => ({ label: v.village, value: v.kw }))} />
              </div>

              <div className="panel">
                <h2>Installations per month</h2>
                <ColumnChart data={data.monthly.map((m) => ({ label: m.label, value: m.count }))} />
              </div>

              <div className="panel">
                <h2>Installed systems by type</h2>
                <BarList data={data.byType.map((x) => ({ label: TYPE_LABEL[x.type] || x.type, value: x.count }))} />
              </div>
            </section>

            <h2 style={{ fontSize: '1.1rem' }}>Village-wise coverage</h2>
            <div className="table-wrap">
              {data.byVillage.length === 0 ? (
                <p className="empty">No applications yet.</p>
              ) : (
                <table>
                  <thead>
                    <tr><th>Village</th><th>District</th><th>Households</th><th>Applications</th><th>Installed</th><th>Capacity</th><th>Coverage</th></tr>
                  </thead>
                  <tbody>
                    {data.byVillage.map((v) => (
                      <tr key={`${v.village}-${v.district}`}>
                        <td>{v.village}</td><td>{v.district}</td><td>{v.households ?? '-'}</td>
                        <td>{v.applications}</td><td>{v.installed}</td><td>{kw(v.kw)} kW</td>
                        <td>{v.coverage == null ? '-' : `${v.coverage.toFixed(1)}%`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </main>
    </AppShell>
  );
}
