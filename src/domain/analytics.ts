/**
 * חישובי הדאשבורד. הכול מחושב מאוסף events (יומן האירועים).
 * רכישות עצמן קורות באתרי המותגים ולכן לא נמדדות ישירות:
 * העתקת קוד ומעבר לאתר המותג הם המדד הכי קרוב לרכישה.
 */
import type { AppEvent, Db } from '../types';
import { DAY } from '../lib/constants';
import { byId, isLive } from './selectors';

export type Period = 1 | 7 | 30;

export interface Kpi {
  key: string;
  label: string;
  hint: string;
  value: number;
  prev: number;
}

const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** חלון התקופה: "היום" = מחצות; 7/30 = ימים אחורה כולל היום */
export function periodRange(p: Period, t: number) {
  const end = t;
  const start = p === 1 ? startOfDay(t) : startOfDay(t) - (p - 1) * DAY;
  const len = end - start;
  return { start, end, prevStart: start - (p === 1 ? DAY : p * DAY), prevEnd: start - (p === 1 ? DAY - len : 0) };
}

const inRange = (e: AppEvent, a: number, b: number) => e.ts >= a && e.ts < b;
const uniqSids = (l: AppEvent[]) => new Set(l.map((e) => e.sid || e.id)).size;
const isClick = (e: AppEvent) => e.type === 'click' || e.type === 'site';

function kpisFor(events: AppEvent[]) {
  return {
    visits: uniqSids(events.filter((e) => e.type === 'visit')),
    signups: events.filter((e) => e.type === 'signup').length,
    copies: events.filter((e) => e.type === 'copy').length,
    clicks: events.filter(isClick).length,
  };
}

export function computeDashboard(db: Db, period: Period, t = Date.now()) {
  const r = periodRange(period, t);
  const cur = db.events.filter((e) => inRange(e, r.start, r.end + 1));
  const prev = db.events.filter((e) => inRange(e, r.prevStart, r.prevEnd));
  const c = kpisFor(cur), p = kpisFor(prev);

  const kpis: Kpi[] = [
    { key: 'visits', label: 'כניסות לאתר', hint: 'ביקורים ייחודיים', value: c.visits, prev: p.visits },
    { key: 'signups', label: 'נרשמו', hint: 'חשבונות חדשים', value: c.signups, prev: p.signups },
    { key: 'copies', label: 'קודים הועתקו', hint: 'הכי קרוב לרכישה', value: c.copies, prev: p.copies },
    { key: 'clicks', label: 'מעברים לאתרי מותגים', hint: 'יציאה לקנייה', value: c.clicks, prev: p.clicks },
  ];

  // משפך: כמה כניסות (sessions) הגיעו לכל שלב
  const sidsWith = (pred: (e: AppEvent) => boolean) => new Set(cur.filter(pred).map((e) => e.sid || e.id));
  const sVisit = sidsWith((e) => e.type === 'visit');
  const steps: [string, Set<string>][] = [
    ['נכנסו לאתר', sVisit],
    ['נרשמו או התחברו', sidsWith((e) => e.type === 'signup' || e.type === 'login')],
    ['חשפו קופון', sidsWith((e) => e.type === 'reveal')],
    ['העתיקו קוד', sidsWith((e) => e.type === 'copy')],
    ['עברו לאתר המותג', sidsWith(isClick)],
  ];
  const funnel = steps.map(([label, s]) => ({ label, n: s.size }));

  // מגמה יומית: תמיד לפחות 14 ימים כדי שיהיה מה לראות
  const days = Math.max(period, 14);
  const d0 = startOfDay(t) - (days - 1) * DAY;
  const daily = Array.from({ length: days }, (_, i) => ({ day: d0 + i * DAY, visits: 0, copies: 0 }));
  const visitSids = daily.map(() => new Set<string>());
  for (const e of db.events) {
    if (e.ts < d0) continue;
    const i = Math.floor((e.ts - d0) / DAY);
    if (i < 0 || i >= days) continue;
    if (e.type === 'visit') visitSids[i].add(e.sid || e.id);
    if (e.type === 'copy') daily[i].copies++;
  }
  daily.forEach((d, i) => (d.visits = visitSids[i].size));

  // טופ 5 לפי העתקות קוד בתקופה
  const copiesBy = new Map<string, number>();
  cur.filter((e) => e.type === 'copy').forEach((e) => {
    const id = String(e.data?.offerId || '');
    if (id) copiesBy.set(id, (copiesBy.get(id) || 0) + 1);
  });
  const infCount = new Map<string, number>();
  const offerRows: { id: string; label: string; sub: string; n: number }[] = [];
  copiesBy.forEach((n, oid) => {
    const o = byId(db, 'offers', oid);
    if (!o) return;
    const inf = byId(db, 'influencers', o.influencerId), b = byId(db, 'brands', o.brandId);
    if (inf) infCount.set(inf.id, (infCount.get(inf.id) || 0) + n);
    const code = byId(db, 'offer_secrets', oid)?.code;
    offerRows.push({ id: oid, label: code || (inf ? `קישור של ${inf.name}` : 'הטבת מותג'), sub: [b?.name, inf?.name].filter(Boolean).join(' · '), n });
  });
  const topInfluencers = [...infCount.entries()]
    .map(([id, n]) => ({ id, label: byId(db, 'influencers', id)?.name || '', n }))
    .sort((a, b) => b.n - a.n).slice(0, 5);
  const topOffers = offerRows.sort((a, b) => b.n - a.n).slice(0, 5);

  // דורש טיפול
  const pending = db.offers.filter((o) => o.status === 'pending');
  const expiring = db.offers.filter((o) => isLive(o, t) && o.end - t < 7 * DAY);
  const reportedIds = [...new Set(db.events.filter((e) => e.type === 'report' && e.ts > t - 30 * DAY).map((e) => String(e.data?.offerId || '')))].filter(Boolean);

  return { range: r, kpis, funnel, daily, topInfluencers, topOffers, actions: { pending, expiring, reportedIds } };
}

/** שינוי באחוזים מול התקופה הקודמת. null כשאין בסיס להשוואה */
export const pctChange = (v: number, prev: number) => (prev ? Math.round(((v - prev) / prev) * 100) : null);
