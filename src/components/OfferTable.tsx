import type { Offer } from '../types';
import { useData } from '../data/DataContext';
import { byId, fullOffer, offerState } from '../domain/selectors';
import { useActions } from '../domain/useActions';
import { STATUS } from '../lib/constants';
import { fmtDate } from '../lib/utils';
import { CodeBox } from './ui/CodeBox';
import { Timer } from './ui/Timer';

/** טבלת הטבות עם נתוני חשיפות. mode=brand מוסיף כפתורי ניהול */
export function OfferTable({ list, mode }: { list: Offer[]; mode: 'inf' | 'brand' }) {
  const { db } = useData();
  const { extend, setPaused } = useActions();
  if (!list.length) return <p className="meta">אין פריטים.</p>;
  const heads = [mode === 'inf' ? 'מותג' : 'משפיענית', 'קוד', 'הנחה', 'סטטוס', 'זמן שנותר', 'חשיפות', 'העתקות', 'הקלקות', ...(mode === 'brand' ? ['פעולות'] : [])];
  return (
    <div className="scroll">
      <table className="stack">
        <thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {list.map((o0) => {
            const o = fullOffer(db, o0), st = offerState(o), b = byId(db, 'brands', o.brandId), inf = byId(db, 'influencers', o.influencerId);
            return (
              <tr key={o.id}>
                <td data-l={heads[0]}>{mode === 'inf' ? b?.name : inf ? inf.name : 'קוד המותג'}</td>
                <td data-l="קוד">{o.code ? <CodeBox code={o.code} small /> : <span className="meta">{o.link ? 'קישור' : '—'}</span>}</td>
                <td data-l="הנחה">{o.discount || '—'}</td>
                <td data-l="סטטוס"><span className={'badge b-' + st}>{STATUS[st]}</span></td>
                <td data-l="זמן שנותר">{st === 'active' ? <Timer end={o.end} /> : <span className="meta">{fmtDate(o.end)}</span>}</td>
                <td data-l="חשיפות" className="n">{o.stats?.reveals || 0}</td>
                <td data-l="העתקות" className="n">{o.stats?.copies || 0}</td>
                <td data-l="הקלקות" className="n">{o.stats?.clicks || 0}</td>
                {mode === 'brand' && (
                  <td data-l="פעולות">
                    <div className="row">
                      {(st === 'active' || st === 'expired') && <button className="btn sm" onClick={() => extend(o0)}>+7 ימים</button>}
                      {st === 'active' && <button className="btn sm" onClick={() => setPaused(o0, true)}>השהיה</button>}
                      {st === 'paused' && <button className="btn sm" onClick={() => setPaused(o0, false)}>חידוש</button>}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
