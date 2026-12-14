/** פונקציות "קריאה" טהורות: מקבלות את הנתונים ומחזירות תוצאה, בלי לשנות כלום */
import type { Db, FullOffer, Me, Offer, OfferStatus } from '../types';
import { defPrefs } from '../lib/constants';
import { sessionOrder } from '../lib/fairness';
import { now } from '../lib/utils';

export const byId = <K extends keyof Db>(db: Db, c: K, id: string | null | undefined) =>
  id ? (db[c] as { id: string }[]).find((x) => x.id === id) as Db[K][number] | undefined : undefined;

export const isAdmin = (me: Me | null) => !!me?.admin;
export const myBrands = (db: Db, me: Me | null) => (me ? db.brands.filter((b) => b.ownerUid === me.uid) : []);
export const myInfluencer = (db: Db, me: Me | null) => (me ? db.influencers.find((i) => i.ownerUid === me.uid) : undefined);

/** יעדי ההתראות שהמשתמש המחובר אמור לקבל */
export function myTargets(db: Db, me: Me | null): string[] {
  if (!me) return ['all'];
  const t = ['all', 'user:' + me.uid, ...myBrands(db, me).map((b) => 'brand:' + b.id)];
  const i = myInfluencer(db, me);
  if (i) t.push('inf:' + i.id);
  if (isAdmin(me)) t.push('admin');
  return t;
}

/** מצרף לחלק הציבורי של ההטבה את החלק הסודי (אם המשתמש רשאי לראות אותו) */
export const fullOffer = (db: Db, o: Offer): FullOffer => {
  const s = byId(db, 'offer_secrets', o.id);
  if (!s) return { ...o };
  const { id: _id, ...rest } = s;
  void _id;
  return { ...o, ...rest };
};

export const offerState = (o: Offer, t = now()): OfferStatus => (o.status === 'active' && o.end <= t ? 'expired' : o.status);
export const isLive = (o: Offer, t = now()) => o.status === 'active' && (o.start || 0) <= t && o.end > t;
export const activeOffers = (db: Db, t = now()) => db.offers.filter((o) => isLive(o, t));

/** ההטבות של מותג בסדר אקראי שקבוע לאורך הכניסה */
export function brandOffers(db: Db, bid: string, t = now()) {
  const l = activeOffers(db, t).filter((o) => o.brandId === bid);
  return sessionOrder('b-' + bid, l.map((o) => o.id)).map((id) => l.find((o) => o.id === id)).filter((o): o is Offer => !!o);
}

export function myNotifications(db: Db, me: Me | null) {
  if (!me) return [];
  const t = myTargets(db, me), p = me.prefs || defPrefs(), fav = me.favorites?.brands || [];
  return db.notifications
    .filter((n) => t.includes(n.to) && (n.to !== 'all' || !n.topic || p[n.topic] || (p.fav_updates && n.brandId && fav.includes(n.brandId))))
    .sort((a, b) => b.ts - a.ts);
}

export const unreadCount = (db: Db, me: Me | null) => myNotifications(db, me).filter((n) => n.ts > (me?.seenAt || 0)).length;

/** בקרת שוויוניות: האם משפיענית מופיעה ראשונה יותר (או פחות) מהצפוי */
export function fairRows(db: Db) {
  const rows = db.influencers.map((i) => {
    const f = byId(db, 'fairness', i.id) || { id: i.id };
    return { i, imp: f.impressions || 0, first: f.firsts || 0, rate: 0, flag: false };
  });
  const T = rows.reduce((s, r) => s + r.imp, 0), F = rows.reduce((s, r) => s + r.first, 0), avg = T ? F / T : 0;
  rows.forEach((r) => {
    r.rate = r.imp ? r.first / r.imp : 0;
    r.flag = r.imp >= 20 && avg > 0 && (r.rate > avg * 2 || r.rate < avg / 2);
  });
  return rows.sort((a, b) => a.i.name.localeCompare(b.i.name, 'he'));
}
