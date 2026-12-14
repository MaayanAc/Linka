import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData, useNow } from '../../../data/DataContext';
import { computeDashboard, pctChange, type Period } from '../../../domain/analytics';
import { byId } from '../../../domain/selectors';
import { TrendChart } from './TrendChart';

const PERIODS: [Period, string][] = [[1, 'היום'], [7, '7 ימים'], [30, '30 ימים']];
const PREV: Record<Period, string> = { 1: 'מאתמול באותה שעה', 7: 'מ-7 הימים שלפני', 30: 'מ-30 הימים שלפני' };

function Change({ v, prev, period }: { v: number; prev: number; period: Period }) {
  const c = pctChange(v, prev);
  if (c === null) return <span className="chg">אין נתון להשוואה</span>;
  const cls = c > 0 ? 'up' : c < 0 ? 'down' : '';
  return <span className={'chg ' + cls}>{c > 0 ? '▲' : c < 0 ? '▼' : '•'} {Math.abs(c)}% {PREV[period]}</span>;
}

/** סקירה: 4 מדדים, משפך, מגמה, טופ 5 ודורש טיפול */
export function Overview() {
  const { db } = useData();
  const t = useNow(30000);
  const [period, setPeriod] = useState<Period>(7);
  const [series, setSeries] = useState<'visits' | 'copies'>('visits');
  const d = computeDashboard(db, period, t);
  const top = d.funnel[0].n || 1;
  const a = d.actions;
  const actionCount = a.pending.length + a.expiring.length + a.reportedIds.length;

  return (
    <>
      <div className="row dash-filters">
        <div className="seg" role="group" aria-label="תקופה">
          {PERIODS.map(([p, l]) => <button key={p} className={period === p ? 'on' : ''} aria-pressed={period === p} onClick={() => setPeriod(p)}>{l}</button>)}
        </div>
      </div>

      {/* 1. ארבעה מדדים */}
      <div className="kpis">
        {d.kpis.map((k) => (
          <div key={k.key} className="card kpi">
            <div className="meta">{k.label}</div>
            <b>{k.value.toLocaleString('he-IL')}</b>
            <Change v={k.value} prev={k.prev} period={period} />
            <div className="note">{k.hint}</div>
          </div>
        ))}
      </div>

      <div className="two">
        {/* 2. משפך */}
        <div className="card">
          <h2>מכניסה ועד קנייה</h2>
          <p className="note">כמה מהמבקרים הגיעו לכל שלב. הרכישה עצמה קורית באתר המותג, אז מעבר לאתר הוא השלב האחרון שאנחנו רואים.</p>
          <ol className="funnel">
            {d.funnel.map((s, i) => {
              const prevN = i ? d.funnel[i - 1].n : 0;
              const conv = i && prevN ? Math.round((s.n / prevN) * 100) : null;
              return (
                <li key={s.label}>
                  <div className="row"><span className="sp">{s.label}</span><b>{s.n.toLocaleString('he-IL')}</b></div>
                  <div className="bar"><i style={{ width: `${Math.max(1, (s.n / top) * 100)}%` }} /></div>
                  {conv !== null && <div className="note">{conv}% מהשלב הקודם</div>}
                </li>
              );
            })}
          </ol>
        </div>

        {/* 5. דורש טיפול */}
        <div className="card action-box">
          <h2>דורש טיפול {actionCount > 0 && <span className="badge b-pending">{actionCount}</span>}</h2>
          {actionCount === 0 && <p className="meta">✓ הכול מטופל. אין משהו שמחכה לך.</p>}
          {a.pending.length > 0 && (
            <div className="act"><span className="badge b-pending">⏳ {a.pending.length}</span> קודים של משפיעניות מחכים לאישור המותג
              <div className="note">{a.pending.slice(0, 3).map((o) => byId(db, 'brands', o.brandId)?.name).join(', ')}</div></div>
          )}
          {a.expiring.length > 0 && (
            <div className="act"><span className="badge b-paused">⌛ {a.expiring.length}</span> הטבות פגות בשבוע הקרוב
              <div className="note">כדאי להזכיר למותגים להאריך או להעלות קוד חדש.</div></div>
          )}
          {a.reportedIds.length > 0 && (
            <div className="act"><span className="badge b-rejected">⚠ {a.reportedIds.length}</span> קודים דווחו כלא עובדים (30 יום)
              <div className="note">{a.reportedIds.slice(0, 3).map((id) => { const o = byId(db, 'offers', id); return o ? byId(db, 'brands', o.brandId)?.name : id; }).join(', ')}</div></div>
          )}
        </div>
      </div>

      {/* 3. מגמה יומית */}
      <div className="card" style={{ margin: '18px 0' }}>
        <div className="row">
          <h2 className="sp">מגמה יומית</h2>
          <div className="seg sm" role="group" aria-label="מדד">
            <button className={series === 'visits' ? 'on' : ''} onClick={() => setSeries('visits')}>כניסות</button>
            <button className={series === 'copies' ? 'on' : ''} onClick={() => setSeries('copies')}>העתקות קוד</button>
          </div>
        </div>
        <TrendChart points={d.daily.map((x) => ({ day: x.day, value: x[series] }))} label={series === 'visits' ? 'כניסות' : 'העתקות קוד'} />
      </div>

      {/* 4. טופ 5 */}
      <div className="two">
        <TopList title="משפיעניות מובילות" sub="לפי העתקות קוד בתקופה" rows={d.topInfluencers.map((r) => ({ ...r, to: `/influencers/${r.id}` }))} />
        <TopList title="קופונים מובילים" sub="לפי העתקות קוד בתקופה" rows={d.topOffers} />
      </div>
    </>
  );
}

function TopList({ title, sub, rows }: { title: string; sub: string; rows: { id: string; label: string; sub?: string; n: number; to?: string }[] }) {
  const max = rows[0]?.n || 1;
  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="note">{sub}</p>
      {rows.length ? (
        <ol className="top">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="row">
                <span className="sp">{r.to ? <Link to={r.to}>{r.label}</Link> : <bdi>{r.label}</bdi>}{r.sub && <span className="note"> · {r.sub}</span>}</span>
                <b>{r.n}</b>
              </div>
              <div className="bar thin"><i style={{ width: `${(r.n / max) * 100}%` }} /></div>
            </li>
          ))}
        </ol>
      ) : <p className="meta">אין עדיין העתקות בתקופה הזו.</p>}
    </div>
  );
}
