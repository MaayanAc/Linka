import type { Db } from '../../types';
import { EVENT_NAMES, STATUS, TYPES } from '../../lib/constants';
import { byId, fairRows, fullOffer, offerState } from '../../domain/selectors';
import { fmtDate, toLocalInput } from '../../lib/utils';

export type CsvKind = 'events' | 'fairness' | 'missing' | 'offers';

/** בונה טקסט CSV (עם BOM כדי שאקסל יציג עברית נכון) ומוריד אותו */
export function buildCsv(db: Db, kind: CsvKind) {
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  let rows: unknown[][];
  if (kind === 'events')
    rows = [['זמן', 'סוג', 'משתמש', 'נתונים'], ...db.events.slice().sort((a, b) => a.ts - b.ts).map((e) => [fmtDate(e.ts), EVENT_NAMES[e.type] || e.type, e.email || 'אורח', JSON.stringify(e.data || {})])];
  else if (kind === 'fairness')
    rows = [['משפיענית', 'חשיפות', 'מקום ראשון', 'שיעור', 'פער חריג'], ...fairRows(db).map((r) => [r.i.name, r.imp, r.first, r.imp ? (r.rate * 100).toFixed(1) + '%' : '', r.flag ? 'כן' : 'לא'])];
  else if (kind === 'missing')
    rows = [['חיפוש', 'פעמים', 'ביקשו עדכון'], ...db.missing_searches.map((m) => [m.term, m.count || 0, (m.notifyUids || []).length])];
  else
    rows = [['מותג', 'משפיענית', 'סוג', 'קוד', 'הנחה', 'סטטוס', 'התחלה', 'סיום', 'חשיפות', 'העתקות', 'הקלקות'], ...db.offers.map((o0) => {
      const o = fullOffer(db, o0);
      return [byId(db, 'brands', o.brandId)?.name, byId(db, 'influencers', o.influencerId)?.name || 'המותג', TYPES[o.type], o.code, o.discount, STATUS[offerState(o)], fmtDate(o.start), fmtDate(o.end), o.stats?.reveals || 0, o.stats?.copies || 0, o.stats?.clicks || 0];
    })];
  return rows.map((r) => r.map(q).join(',')).join('\n');
}

export function downloadCsv(text: string, kind: CsvKind) {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = `linka-${kind}-${toLocalInput(Date.now()).slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    /* בתצוגות מסוימות ההורדה חסומה */
  }
}
