'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import useRequireRole from '@/lib/useRequireRole';
import AppShell from '@/components/AppShell';
import '../admin/admin.css';
import './calculator.css';

// Assumptions (shown to the user in "How this is calculated")
const PERFORMANCE_RATIO = 0.75; // losses in wiring, dust, heat, inverter
const PANEL_WATT = 400;         // one solar panel
const ROOF_M2_PER_KW = 10;      // roof area needed per kW
const NIGHT_SHARE = 0.5;        // share of daily energy used when sun is not shining
const BATTERY_DOD = 0.8;        // usable battery depth of discharge
const BATTERY_VOLT = 12;

const PRESETS = [
  { name: 'LED bulb', watt: 9, hours: 5 },
  { name: 'Tube light', watt: 20, hours: 5 },
  { name: 'Ceiling fan', watt: 70, hours: 8 },
  { name: 'Table fan', watt: 50, hours: 6 },
  { name: 'TV (LED)', watt: 80, hours: 4 },
  { name: 'Refrigerator', watt: 150, hours: 8 },
  { name: 'Mobile charger', watt: 10, hours: 3 },
  { name: 'Laptop', watt: 60, hours: 4 },
  { name: 'Wi-Fi router', watt: 10, hours: 24 },
  { name: 'Air cooler', watt: 150, hours: 8 },
  { name: 'Water pump (1 HP)', watt: 750, hours: 1 },
  { name: 'Washing machine', watt: 400, hours: 1 },
  { name: 'Mixer grinder', watt: 500, hours: 0.5 },
  { name: 'Iron', watt: 1000, hours: 0.5 },
  { name: 'AC (1.5 ton)', watt: 1500, hours: 6 },
];

const num = (v) => Number(v) || 0;
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const inr = (n) => `Rs ${Math.round(n).toLocaleString('en-IN')}`;

export default function Calculator() {
  const { ready, user, logout } = useRequireRole('villager');
  const nextId = useRef(10);
  const [mode, setMode] = useState('appliances');
  const [rows, setRows] = useState([
    { id: 1, name: 'LED bulb', watt: 9, qty: 4, hours: 5 },
    { id: 2, name: 'Ceiling fan', watt: 70, qty: 2, hours: 8 },
    { id: 3, name: 'TV (LED)', watt: 80, qty: 1, hours: 4 },
    { id: 4, name: 'Mobile charger', watt: 10, qty: 2, hours: 3 },
  ]);
  const [units, setUnits] = useState('');
  const [sunHours, setSunHours] = useState(5);
  const [tariff, setTariff] = useState(6);
  const [offGrid, setOffGrid] = useState(false);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!ready) return;
    api.get('/products').then((res) => setProducts(res.data.products)).catch(() => {});
  }, [ready]);

  const addPreset = (e) => {
    const p = PRESETS.find((x) => x.name === e.target.value);
    if (p) setRows([...rows, { id: nextId.current++, name: p.name, watt: p.watt, qty: 1, hours: p.hours }]);
    e.target.value = '';
  };
  const addCustom = () => setRows([...rows, { id: nextId.current++, name: 'Other', watt: '', qty: 1, hours: '' }]);
  const updateRow = (id, key, value) => setRows(rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  const removeRow = (id) => setRows(rows.filter((r) => r.id !== id));

  const calc = useMemo(() => {
    const sun = Math.max(num(sunHours), 1);
    const connectedW = rows.reduce((s, r) => s + num(r.qty) * num(r.watt), 0);
    const dailyKwh =
      mode === 'units'
        ? num(units) / 30
        : rows.reduce((s, r) => s + num(r.qty) * num(r.watt) * num(r.hours), 0) / 1000;
    if (dailyKwh <= 0) return null;

    const sizeKw = dailyKwh / (sun * PERFORMANCE_RATIO);
    const panels = Math.ceil((sizeKw * 1000) / PANEL_WATT);
    const installedKw = (panels * PANEL_WATT) / 1000;
    const monthlyGen = installedKw * sun * PERFORMANCE_RATIO * 30;
    const monthlyUse = dailyKwh * 30;
    const saving = Math.min(monthlyGen, monthlyUse) * num(tariff);
    const batteryKwh = (dailyKwh * NIGHT_SHARE) / BATTERY_DOD;
    const inverterKva =
      mode === 'appliances' && connectedW > 0
        ? Math.ceil(((connectedW * 1.25) / 1000) * 4) / 4
        : Math.ceil(sizeKw * 4) / 4;

    return {
      dailyKwh, sizeKw, panels, installedKw, monthlyGen, monthlyUse, saving,
      roofM2: sizeKw * ROOF_M2_PER_KW,
      batteryKwh, batteryAh: (batteryKwh * 1000) / BATTERY_VOLT,
      inverterKva, connectedW, sun,
    };
  }, [rows, mode, units, sunHours, tariff]);

  // Pick a matching panel product from admin's stock
  const match = useMemo(() => {
    if (!calc) return null;
    const requiredW = calc.sizeKw * 1000;
    const panels = products.filter((p) => p.type === 'panel' && p.capacityWatt > 0)
      .sort((a, b) => a.capacityWatt - b.capacityWatt);
    if (panels.length === 0) return null;
    let pick = panels.find((p) => p.capacityWatt >= requiredW);
    let count = 1;
    if (!pick) {
      pick = panels[panels.length - 1];
      count = Math.ceil(requiredW / pick.capacityWatt);
    }
    const total = pick.price * count;
    return { pick, count, total, payable: total * (1 - (pick.subsidyPercent || 0) / 100) };
  }, [calc, products]);

  if (!ready) return <p className="center-msg">Loading...</p>;

  return (
    <AppShell user={user} logout={logout}>
      <main className="content" style={{ maxWidth: 1150 }}>
        <div className="page-head">
          <div>
            <Link href="/home" className="back">Back to home</Link>
            <h1>Capacity calculator</h1>
          </div>
        </div>

        <div className="calc">
          {/* INPUTS */}
          <div>
            <section className="panel">
              <h2>How much electricity do you use?</h2>
              <div className="seg" role="group" aria-label="Calculation method">
                <button type="button" aria-pressed={mode === 'appliances'} onClick={() => setMode('appliances')}>
                  By appliances
                </button>
                <button type="button" aria-pressed={mode === 'units'} onClick={() => setMode('units')}>
                  By electricity bill
                </button>
              </div>

              {mode === 'units' ? (
                <label>Units used per month (see your bill)
                  <input type="number" min="0" value={units} onChange={(e) => setUnits(e.target.value)} placeholder="Example: 150" />
                </label>
              ) : (
                <>
                  <div className="app-head" aria-hidden="true">
                    <span>Appliance</span><span>Watt</span><span>Qty</span><span>Hours/day</span><span />
                  </div>
                  {rows.map((r) => (
                    <div className="app-row" key={r.id}>
                      <input aria-label="Appliance name" value={r.name} onChange={(e) => updateRow(r.id, 'name', e.target.value)} />
                      <input aria-label="Watt" type="number" min="0" value={r.watt} onChange={(e) => updateRow(r.id, 'watt', e.target.value)} />
                      <input aria-label="Quantity" type="number" min="0" value={r.qty} onChange={(e) => updateRow(r.id, 'qty', e.target.value)} />
                      <input aria-label="Hours per day" type="number" min="0" max="24" step="0.5" value={r.hours} onChange={(e) => updateRow(r.id, 'hours', e.target.value)} />
                      <button type="button" className="x" onClick={() => removeRow(r.id)} aria-label={`Remove ${r.name}`}>×</button>
                    </div>
                  ))}
                  <div className="app-tools">
                    <select onChange={addPreset} defaultValue="" aria-label="Add an appliance">
                      <option value="">Add an appliance</option>
                      {PRESETS.map((p) => <option key={p.name} value={p.name}>{p.name} ({p.watt} W)</option>)}
                    </select>
                    <button type="button" className="btn plain sm" onClick={addCustom}>Add other</button>
                  </div>
                </>
              )}
            </section>

            <section className="panel">
              <h2>Your area and needs</h2>
              <div className="form-grid">
                <label>Sunshine hours per day
                  <input type="number" min="1" max="8" step="0.5" value={sunHours} onChange={(e) => setSunHours(e.target.value)} />
                </label>
                <label>Electricity price (Rs per unit)
                  <input type="number" min="0" step="0.5" value={tariff} onChange={(e) => setTariff(e.target.value)} />
                </label>
                <label className="wide" style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600 }}>
                  <input type="checkbox" checked={offGrid} onChange={(e) => setOffGrid(e.target.checked)} style={{ width: 'auto' }} />
                  I also want battery backup for night and power cuts
                </label>
              </div>
              <p className="note" style={{ marginTop: 12 }}>Most of India gets 4.5 to 5.5 sunshine hours a day. Leave 5 if you are not sure.</p>
            </section>
          </div>

          {/* RESULTS */}
          <div className="result">
            {!calc ? (
              <section className="panel">
                <h2>Your result</h2>
                <p className="panel-note" style={{ margin: 0 }}>
                  {mode === 'units'
                    ? 'Enter your monthly units to see the solar system size you need.'
                    : 'Add at least one appliance with watt and hours to see the solar system size you need.'}
                </p>
              </section>
            ) : (
              <>
                <section className="stats">
                  <div className="stat main">
                    <span>Recommended solar system</span>
                    <b>{r2(calc.sizeKw)} kW</b>
                    <small>{calc.panels} panels of {PANEL_WATT} W = {r2(calc.installedKw)} kW installed</small>
                  </div>
                  <div className="stat"><b>{r1(calc.dailyKwh)} kWh</b><span>Energy used per day</span></div>
                  <div className="stat"><b>{Math.ceil(calc.roofM2)} m²</b><span>Roof area needed</span><small>about {Math.ceil(calc.roofM2 * 10.76)} sq ft</small></div>
                  <div className="stat"><b>{inr(calc.saving)}</b><span>Saving per month</span><small>at Rs {num(tariff)} per unit</small></div>
                  <div className="stat"><b>{Math.round(calc.monthlyGen)} units</b><span>Generated per month</span></div>
                  <div className="stat"><b>{calc.inverterKva} kVA</b><span>Inverter size</span></div>
                  {offGrid && (
                    <div className="stat">
                      <b>{r1(calc.batteryKwh)} kWh</b><span>Battery capacity</span>
                      <small>about {Math.ceil(calc.batteryAh)} Ah at {BATTERY_VOLT} V</small>
                    </div>
                  )}
                </section>

                <section className="panel match">
                  <h2>Matching product from our stock</h2>
                  {match ? (
                    <>
                      <h3>{match.count} x {match.pick.name}</h3>
                      <p>{match.pick.capacityWatt} W each, total {r2((match.pick.capacityWatt * match.count) / 1000)} kW</p>
                      <p>Price: {inr(match.total)}, subsidy {match.pick.subsidyPercent}%</p>
                      <p><b>You pay about {inr(match.payable)}</b></p>
                      {match.pick.stock < match.count && (
                        <p className="warn">Only {match.pick.stock} in stock right now. Ask the office about availability.</p>
                      )}
                      <div className="actions">
                        <Link href="/apply" className="btn" style={{ textDecoration: 'none' }}>Apply for solar</Link>
                      </div>
                    </>
                  ) : (
                    <p className="panel-note" style={{ margin: 0 }}>No solar panel products are available right now.</p>
                  )}
                </section>
              </>
            )}

            <section className="panel">
              <details className="how">
                <summary>How this is calculated</summary>
                <p>
                  Daily energy = sum of <code>watt x quantity x hours</code> / 1000 (or monthly units / 30).<br />
                  System size (kW) = daily energy / (sunshine hours x {PERFORMANCE_RATIO}).<br />
                  The {PERFORMANCE_RATIO} is the performance ratio. It covers losses from heat, dust, wiring and the inverter.<br />
                  Panels = system size / {PANEL_WATT} W, rounded up.<br />
                  Roof area = {ROOF_M2_PER_KW} m² per kW.<br />
                  Inverter = connected load x 1.25 safety margin.<br />
                  Battery = daily energy x {NIGHT_SHARE * 100}% (night use) / {BATTERY_DOD * 100}% usable depth.<br />
                  Saving = units generated (up to your use) x price per unit.
                </p>
                <p className="note">This is an estimate. The final design is decided after a site visit by our technician.</p>
              </details>
            </section>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
