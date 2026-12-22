/**
 * כל הפעולות שמשנות נתונים במקום אחד.
 * הפעולות קוראות את המצב העדכני מ-latest כדי לעבוד נכון גם אחרי await או התחברות.
 */
import { useMemo } from 'react';
import type { Offer, Topic } from '../types';
import { latest } from '../data/DataContext';
import { useToast } from '../components/ui/Toast';
import { ls, ss } from '../lib/storage';
import { missId } from '../lib/search';
import { lev, norm, now } from '../lib/utils';
import { sessionId } from '../lib/session';
import { DAY } from '../lib/constants';
import { activeOffers, brandOffers, byId } from './selectors';
import type { buildOffer } from './offers';

const cur = () => {
  if (!latest.current) throw new Error('data not ready');
  return latest.current;
};

/** רושם ביקור פעם אחת לכל כניסה (session) */
export function logVisit() {
  if (ss.get('linka.visited', 0)) return;
  ss.set('linka.visited', 1);
  log('visit', { path: location.pathname });
}

export function log(type: string, data: Record<string, unknown> = {}) {
  const { store, me } = cur();
  store.add('events', { type, uid: me?.uid || null, email: me?.email || null, sid: sessionId(), data, ts: now() }).catch(() => {});
}

export function notify(to: string, title: string, body: string, extra: { topic?: Topic; brandId?: string; offerId?: string | null } = {}) {
  return cur().store.add('notifications', { to, title, body, ts: now(), ...extra }).catch((e) => console.warn(e));
}

export async function saveOffer(o: ReturnType<typeof buildOffer>) {
  const { store } = cur();
  const id = store.newId('offers');
  await store.add('offers', { id, ...o.pub });
  await store.set('offer_secrets', id, o.sec);
  log('offer_create', { offerId: id, brandId: o.pub.brandId, status: o.pub.status });
  return id;
}

export function announceOffer(bid: string) {
  const b = byId(cur().db, 'brands', bid);
  notify('all', 'הטבה חדשה ב-LINKA', `הטבה חדשה במותג ${b?.name || ''}`, { topic: 'new_offers', brandId: bid });
}

/** כשמותג חדש נפתח: מעדכנים מי שחיפש אותו ולא מצא */
export function resolveMissing(id: string, names: string[], brandName: string) {
  const { db, store } = cur();
  db.missing_searches
    .filter((m) => names.some((n) => n && lev(norm(n), norm(m.term)) <= 2))
    .forEach((m) => {
      (m.notifyUids || []).forEach((u) => notify('user:' + u, 'המותג שביקשת הצטרף!', `${brandName} זמין עכשיו ב-LINKA`, { brandId: id }));
      store.update('missing_searches', m.id, { resolvedBrandId: id });
    });
}

export function useActions() {
  const toast = useToast();
  return useMemo(() => {
    const store = () => cur().store;

    async function copy(text: string, offerId?: string) {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        const t = document.createElement('textarea');
        t.value = text;
        t.style.position = 'fixed';
        t.style.opacity = '0';
        document.body.appendChild(t);
        t.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          /* ignore */
        }
        t.remove();
      }
      toast(ok ? 'הקוד הועתק בהצלחה' : 'לא הצלחנו להעתיק, סמנו את הקוד ידנית');
      if (offerId && ok) {
        store().incr('offers', offerId, 'stats.copies');
        log('copy', { offerId });
      }
    }

    async function toggleFav(kind: 'brands' | 'influencers', id: string) {
      const { me } = cur();
      if (!me) return;
      const f = { brands: [...(me.favorites?.brands || [])], influencers: [...(me.favorites?.influencers || [])] };
      f[kind] = f[kind].includes(id) ? f[kind].filter((x) => x !== id) : [...f[kind], id];
      await store().saveProfile({ favorites: f });
    }

    function recordMissing(term: string) {
      const k = norm(term);
      if (k.length < 2) return;
      const done = ss.get<string[]>('linka.miss', []);
      if (done.includes(k)) return;
      ss.set('linka.miss', [...done, k]);
      const id = missId(term);
      store().set('missing_searches', id, { term, ts: now() }).then(() => store().incr('missing_searches', id, 'count'));
      log('missing_search', { term });
    }

    async function notifyMissing(term: string) {
      const { me } = cur();
      if (!me) return;
      recordMissing(term);
      await store().set('missing_searches', missId(term), { term, ts: now() });
      await store().arr('missing_searches', missId(term), 'notifyUids', me.uid);
      log('search_notify', { term });
    }

    /** ספירת חשיפות לבקרת השוויוניות: פעם אחת לכל כניסה לעמוד מותג */
    function trackImpressions(bid: string) {
      const k = 'linka.imp.' + bid;
      if (ss.get(k, 0)) return;
      const list = brandOffers(cur().db, bid);
      if (!list.length) return;
      ss.set(k, 1);
      let first = true;
      list.forEach((o) => {
        if (!o.influencerId) return;
        store().incr('fairness', o.influencerId, 'impressions');
        if (first) {
          store().incr('fairness', o.influencerId, 'firsts');
          first = false;
        }
      });
      log('view_brand', { brandId: bid, cards: list.length });
    }

    function checkExpiring() {
      const { me, db } = cur();
      if (!me) return;
      const fav = me.favorites?.brands || [], k = 'linka.exp.' + me.uid, done = ls.get<string[]>(k, []);
      activeOffers(db)
        .filter((o) => fav.includes(o.brandId) && o.end - now() < DAY && !done.includes(o.id))
        .forEach((o) => {
          done.push(o.id);
          const b = byId(db, 'brands', o.brandId);
          notify('user:' + me.uid, 'הטבה עומדת לפוג', `הטבה במותג ${b?.name || ''} מסתיימת בעוד פחות מ-24 שעות`, { topic: 'expiring', brandId: o.brandId });
        });
      ls.set(k, done);
    }

    /** אישור או דחייה של קוד שמשפיענית העלתה */
    async function decide(oid: string, ok: boolean) {
      const { db, me } = cur();
      const o = byId(db, 'offers', oid);
      if (!o || !me) return;
      const b = byId(db, 'brands', o.brandId);
      await store().update('offers', oid, { status: ok ? 'active' : 'rejected', decidedAt: now(), decidedBy: me.uid });
      if (o.influencerId) {
        notify('inf:' + o.influencerId, ok ? 'הקוד שלך אושר' : 'הקוד שלך נדחה', `${b?.name || 'המותג'} ${ok ? 'אישר את הקוד והוא מפורסם עכשיו' : 'דחה את הקוד'}`);
        const i = byId(db, 'influencers', o.influencerId);
        if (ok && i && !(i.brandIds || []).includes(o.brandId)) await store().arr('influencers', i.id, 'brandIds', o.brandId);
      }
      if (ok) announceOffer(o.brandId);
      log(ok ? 'approve' : 'reject', { offerId: oid });
      toast(ok ? 'הקוד אושר ופורסם' : 'הקוד נדחה');
    }

    async function extend(o: Offer) {
      await store().update('offers', o.id, { end: Math.max(o.end, now()) + 7 * DAY, status: 'active' });
      notify('all', 'הארכת תוקף הטבה', `הטבה במותג ${byId(cur().db, 'brands', o.brandId)?.name || ''} הוארכה ב-7 ימים`, { topic: 'extensions', brandId: o.brandId });
      log('extend', { offerId: o.id });
      toast('התוקף הוארך ב-7 ימים');
    }
    async function setPaused(o: Offer, paused: boolean) {
      await store().update('offers', o.id, { status: paused ? 'paused' : 'active' });
      log(paused ? 'pause' : 'resume', { offerId: o.id });
      toast(paused ? 'ההטבה הושהתה' : 'ההטבה חודשה');
    }

    function report(oid: string) {
      const { db } = cur();
      const o = byId(db, 'offers', oid), b = o && byId(db, 'brands', o.brandId);
      notify('admin', 'דיווח על קוד לא תקין', `דווח קוד לא תקין במותג ${b?.name || ''}`, { offerId: oid });
      if (o) notify('brand:' + o.brandId, 'דיווח על קוד לא תקין', 'צרכן דיווח שאחד הקודים שלך לא עובד. כדאי לבדוק.', { offerId: oid });
      log('report', { offerId: oid });
    }

    return { toast, copy, toggleFav, recordMissing, notifyMissing, trackImpressions, checkExpiring, decide, extend, setPaused, report };
  }, [toast]);
}
