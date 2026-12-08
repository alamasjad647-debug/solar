// Simple dependency-free charts (CSS based)

export function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <p className="chart-empty">No data yet.</p>;
  let acc = 0;
  const stops = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const start = (acc / total) * 100;
      acc += d.value;
      return `${d.color} ${start}% ${(acc / total) * 100}%`;
    })
    .join(', ');
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(${stops})` }} role="img"
        aria-label={data.map((d) => `${d.label} ${d.value}`).join(', ')}>
        <div className="donut-hole">{total}</div>
      </div>
      <ul className="legend">
        {data.map((d) => (
          <li key={d.label}><i style={{ background: d.color }} />{d.label}: <b>{d.value}</b></li>
        ))}
      </ul>
    </div>
  );
}

export function BarList({ data, unit = '' }) {
  if (data.length === 0 || data.every((d) => d.value === 0)) return <p className="chart-empty">No data yet.</p>;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="barlist">
      {data.map((d) => (
        <div className="bar-row" key={d.label}>
          <span className="bar-label" title={d.label}>{d.label}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(d.value / max) * 100}%` }} /></div>
          <span className="bar-val">{Number(d.value.toFixed(2))}{unit}</span>
        </div>
      ))}
    </div>
  );
}

export function ColumnChart({ data }) {
  if (data.every((d) => d.value === 0)) return <p className="chart-empty">No installations in the last 6 months.</p>;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="cols">
      {data.map((d) => (
        <div className="col" key={d.label}>
          <b>{d.value}</b>
          <div className="col-bar" style={{ height: `${(d.value / max) * 110}px` }} />
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
