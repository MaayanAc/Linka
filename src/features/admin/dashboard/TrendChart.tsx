import { useRef, useState } from 'react';

interface Point { day: number; value: number }

const fmtDay = (t: number) => new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });

/** גרף קו יומי פשוט ב-SVG, עם קו סמן וחלונית ערך במעבר עכבר / מגע */
export function TrendChart({ points, label }: { points: Point[]; label: string }) {
  const W = 640, H = 220, padL = 36, padR = 12, padT = 14, padB = 28;
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<SVGSVGElement>(null);
  const max = Math.max(1, ...points.map((p) => p.value));
  const nice = Math.ceil(max / 5) * 5 || 5;
  // ציר הזמן מימין לשמאל, כמו קריאה בעברית: היום הכי חדש בצד שמאל
  const x = (i: number) => W - padR - (i * (W - padL - padR)) / Math.max(1, points.length - 1);
  const y = (v: number) => padT + (1 - v / nice) * (H - padT - padB);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
  const ticks = [0, nice / 2, nice];
  const every = Math.ceil(points.length / 7);

  function move(clientX: number) {
    const r = box.current!.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    const i = Math.round(((W - padR - px) / (W - padL - padR)) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  }

  const h = hover != null ? points[hover] : null;
  return (
    <div className="chart">
      <svg ref={box} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} לפי יום`}
        onPointerMove={(e) => move(e.clientX)} onPointerLeave={() => setHover(null)}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} className="grid" />
            <text x={padL - 6} y={y(v) + 4} className="ax" textAnchor="end">{v}</text>
          </g>
        ))}
        {points.map((p, i) => (i % every === 0 ? <text key={p.day} x={x(i)} y={H - 8} className="ax" textAnchor="middle">{fmtDay(p.day)}</text> : null))}
        <path d={path} className="line" />
        {h && hover != null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} className="cross" />
            <circle cx={x(hover)} cy={y(h.value)} r={5} className="dot" />
          </>
        )}
      </svg>
      {h && hover != null && (
        <div className="tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <b>{h.value}</b> <span>{label}</span><br /><span className="meta">{fmtDay(h.day)}</span>
        </div>
      )}
      <details className="note">
        <summary>הצגה כטבלה</summary>
        <table><thead><tr><th>תאריך</th><th>{label}</th></tr></thead>
          <tbody>{points.slice().reverse().map((p) => <tr key={p.day}><td>{fmtDay(p.day)}</td><td className="n">{p.value}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}
