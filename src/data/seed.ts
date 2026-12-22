import type { Db, Offer, OfferType } from '../types';
import { DAY, HOUR, defPrefs } from '../lib/constants';
import { now } from '../lib/utils';
import type { LocalUser } from './LocalStore';

/**
 * נתוני דוגמה. המשפיעניות וקודי הקופון בדויים. חלק מהמותגים אמיתיים (קסטרו, סופר-פארם וכו'),
 * ואין שום שיתוף פעולה איתם: כל ההטבות מסומנות isDemo ומוצגות עם התגית "קופון דמו – לא למימוש".
 * אין כאן קישורי אינסטגרם/טיקטוק, כדי לא לקשר לחשבונות של אנשים אמיתיים.
 */
export function seed(): { db: Db; users: LocalUser[] } {
  const t = now();
  const db: Db = { brands: [], influencers: [], offers: [], offer_secrets: [], events: [], missing_searches: [], notifications: [], fairness: [] };

  const B: [string, string, string, string][] = [
    ['nora', 'נורה בייסיק', 'Nora Basic', 'אופנה'], ['tova', 'טובה דנים', 'Tova Denim', 'אופנה'],
    ['sela', 'סלע הום', 'Sela Home', 'מצעים ומגבות'], ['glow', 'גלואו לאב', 'Glow Lab', 'ביוטי וטיפוח'],
    ['pilpel', 'פלפל ומלח', 'Pilpel Vemelach', 'מוצרי מטבח'], ['ruach', 'רוח קלה', 'Ruach Kala', 'לייף סטייל'],
    ['meshi', 'משי ומגבת', 'Meshi Towels', 'מצעים ומגבות'],
  ];
  db.brands = B.map(([id, name, nameEn, category]) => ({
    id, name, nameEn, category, url: `https://example.com/${id}`, desc: 'מותג בדוי לצורך הדגמה.', ownerUid: id === 'nora' ? 'u-brand' : null, createdAt: t - 30 * DAY,
  }));
  // מותגים אמיתיים, עם הקישור לאתר הרשמי. בלי לוגו (מוצג שם המותג) ובלי אינסטגרם עד שיש קישור מאומת
  const RB: [string, string, string, string, string, string][] = [
    ['castro', 'קסטרו', 'Castro', 'אופנה', 'https://www.castro.com/', 'רשת אופנה ישראלית לנשים ולגברים.'],
    ['super-pharm', 'סופר-פארם', 'Super-Pharm', 'ביוטי וטיפוח', 'https://shop.super-pharm.co.il/', 'רשת פארם עם מגוון מוצרי טיפוח, איפור וקוסמטיקה.'],
    ['decathlon', 'דקטלון', 'Decathlon', 'כושר וספורט', 'https://www.decathlon.co.il/', 'רשת לציוד ספורט, בגדי ספורט ופעילות בחוץ.'],
    ['terminal-x', 'טרמינל X', 'TERMINAL X', 'אופנה', 'https://www.terminalx.com/', 'אתר אופנה ולייף סטייל אונליין.'],
    ['fox-home', 'פוקס הום', 'FOX HOME', 'עיצוב הבית', 'https://www.foxhome.co.il/', 'רשת לעיצוב הבית, טקסטיל ואקססוריז.'],
  ];
  RB.forEach(([id, name, nameEn, category, url, desc]) => db.brands.push({ id, name, nameEn, category, url, desc, ownerUid: null, createdAt: t - 10 * DAY }));

  const I: [string, string, string, string][] = [
    ['noa', 'נועה לוי', 'noa.levi.style', ''], ['maya', 'מאיה כהן', '', 'mayacohen'], ['shira', 'שירה אברהם', 'shira.home', 'shira.abr'],
    ['yael', 'יעל ביטון', 'yael.cooks', ''], ['tamar', 'תמר פרץ', '', 'tamarglow'], ['hadar', 'הדר מזרחי', 'hadar.daily', 'hadarmiz'],
    ['lior', 'ליאור דהן', 'lior.d.look', ''], ['adi', 'עדי שושן', '', 'adi.shoshan'], ['roni', 'רוני אזולאי', 'roni.az', ''],
  ];
  db.influencers = I.map(([id, name]) => ({
    id, name, instagram: '', tiktok: '', bio: '', brandIds: [], ownerUid: id === 'noa' ? 'u-inf' : null, createdAt: t - 20 * DAY,
  }));
  // חמש משפיעניות בדויות, אחת לכל נישה. התמונות נוצרו ב-AI (public/assets/influencers)
  const RI: [string, string, string, string, string][] = [
    ['maya-levy', 'מיה לוי', 'אופנה וסטייל', 'אופנה', 'יוצרת תוכן המתמקדת באופנה, טרנדים, אאוטפיטים ואקססוריז.'],
    ['noa-rosen', 'נועה רוזן', 'ביוטי וטיפוח', 'ביוטי וטיפוח', 'יוצרת תוכן המתמקדת באיפור, טיפוח עור, שיער ומוצרי קוסמטיקה.'],
    ['daniel-cohen', 'דניאל כהן', 'כושר וספורט', 'כושר וספורט', 'יוצרת תוכן המתמקדת בכושר, אימונים, בגדי ספורט ואורח חיים פעיל.'],
    ['shani-edri', 'שני אדרי', 'אופנה ולייף סטייל', 'לייף סטייל', 'יוצרת תוכן המתמקדת בקניות אונליין, טרנדים, אופנה ומוצרי לייף סטייל.'],
    ['roni-hadar', 'רוני הדר', 'עיצוב הבית ולייף סטייל', 'עיצוב הבית', 'יוצרת תוכן המתמקדת בעיצוב הבית, אקססוריז, ארגון וסגנון חיים.'],
  ];
  RI.forEach(([id, name, niche, category, bio]) => db.influencers.push({
    id, name, niche, category, bio, photo: `assets/influencers/${id}.webp`, instagram: '', tiktok: '', brandIds: [], ownerUid: null, createdAt: t - 5 * DAY,
  }));

  const P: [string, string | null, string, string, OfferType?][] = [
    ['nora', 'noa', 'NOA15', '15%'], ['nora', 'maya', 'MAYA20', '20%'], ['nora', 'lior', 'LIOR10', '10%'], ['nora', null, 'WELCOME10', '10%'],
    ['tova', 'maya', 'TOVA-MAYA', '12%'], ['tova', 'adi', '', '15%', 'autolink'], ['sela', 'shira', 'SHIRA25', '25%'], ['sela', 'hadar', 'HADAR15', '15%'],
    ['glow', 'tamar', 'GLOW-TAMAR', '20%'], ['glow', 'noa', 'NOAGLOW', '15%'], ['glow', 'roni', '', '', 'link'], ['pilpel', 'yael', 'YAEL12', '12%'],
    ['pilpel', 'hadar', 'HADARCOOK', '10%'], ['ruach', 'roni', 'RONI15', '15%'], ['ruach', 'adi', 'ADI10', '10%'], ['meshi', 'shira', 'MESHI-S', '18%'],
    ['meshi', 'lior', 'LIORHOME', '20%'],
    ['castro', 'maya-levy', 'MAYA15', '15%'], ['super-pharm', 'noa-rosen', 'NOA20', '20%'], ['decathlon', 'daniel-cohen', 'DANI10', '10%'],
    ['terminal-x', 'shani-edri', 'SHANI15', '15%'], ['fox-home', 'roni-hadar', 'RONI25', '25%'],
  ];
  const stats = (r = 0, c = 0, k = 0) => ({ reveals: r, copies: c, clicks: k });
  P.forEach(([b, i, code, discount, type = 'code'], k) => {
    const real = RB.some((r) => r[0] === b);
    const id = 'o' + k;
    const offer: Offer = {
      id, brandId: b, influencerId: i, type, status: 'active', start: t - 2 * DAY,
      end: t + (k % 6) * DAY + ((k % 4) + 1) * 5 * HOUR + k * 7 * 60e3 + (real ? 30 * DAY : 0), createdBy: 'brand', stats: stats(), isDemo: true, createdAt: t - 2 * DAY,
    };
    db.offers.push(offer);
    db.offer_secrets.push({ id, code, discount, link: type === 'code' ? '' : `https://example.com/${b}?ref=${i}`, terms: real ? 'קוד לדוגמה בלבד. אין שיתוף פעולה עם המותג והקוד לא יעבוד באתר שלו.' : 'בקנייה מעל 150 ₪. לא כפל מבצעים.' });
    const inf = i ? db.influencers.find((x) => x.id === i) : undefined;
    if (inf && !inf.brandIds.includes(b)) inf.brandIds.push(b);
  });
  db.offers.push({ id: 'op', brandId: 'nora', influencerId: 'shira', type: 'code', status: 'pending', start: t, end: t + 10 * DAY, createdBy: 'influencer', stats: stats(), isDemo: true, createdAt: t - 3 * HOUR });
  db.offer_secrets.push({ id: 'op', code: 'SHIRA-NORA', discount: '15%', link: '', terms: 'על כל האתר' });
  db.offers.push({ id: 'ox', brandId: 'nora', influencerId: 'noa', type: 'code', status: 'active', start: t - 9 * DAY, end: t - DAY, createdBy: 'brand', stats: stats(4, 3, 2), isDemo: true, createdAt: t - 9 * DAY });
  db.offer_secrets.push({ id: 'ox', code: 'BLACKFRIDAY', discount: '30%', link: '', terms: '' });

  const U = (id: string, email: string, name: string, admin = false): LocalUser => ({
    id, email, pass: 'demo1234', name, admin, favorites: { brands: [], influencers: [] }, prefs: defPrefs(), seenAt: 0,
  });
  const users = [
    U('u-cons', 'dana@demo.linka', 'דנה (צרכנית לדוגמה)'), U('u-inf', 'noa@demo.linka', 'נועה לוי'),
    U('u-brand', 'nora@demo.linka', 'צוות נורה בייסיק'), U('u-admin', 'admin@demo.linka', 'מנהלת ראשית (דוגמה)', true),
  ];
  db.notifications = [{ id: 'n1', to: 'brand:nora', title: 'קוד חדש ממתין לאישור', body: 'שירה אברהם העלתה קוד חדש לנורה בייסיק', ts: t - 3 * HOUR }];
  db.missing_searches = [{ id: 'm-אורניםקוסמטיקס', term: 'אורנים קוסמטיקס', count: 3, notifyUids: [], ts: t - DAY }];
  db.events = seedEvents(t, db.offers.filter((o) => o.status === 'active' && o.end > t).map((o) => o.id));
  return { db, users };
}

/** אירועים בדויים ל-60 ימים אחורה, כדי שהדאשבורד יראה חי במצב מקומי */
function seedEvents(t: number, offerIds: string[]) {
  let a = 20261214;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const ev: Db['events'] = [];
  let n = 0;
  const push = (type: string, ts: number, sid: string, data: Record<string, unknown> = {}) =>
    ev.push({ id: 'e' + n++, type, uid: null, email: null, sid, data, ts });
  for (let d = 59; d >= 1; d--) {
    const day = t - d * DAY;
    const weekend = new Date(day).getDay() >= 5 ? 1.3 : 1;
    const visits = Math.round((18 + (60 - d) * 0.35 + rnd() * 10) * weekend);
    for (let v = 0; v < visits; v++) {
      const sid = `s${d}-${v}`, ts = day + rnd() * DAY * 0.9;
      push('visit', ts, sid);
      if (rnd() < 0.3) push(rnd() < 0.25 ? 'signup' : 'login', ts + 6e4, sid);
      else continue;
      if (rnd() > 0.7) continue;
      const offerId = offerIds[Math.floor(rnd() * offerIds.length)];
      push('reveal', ts + 12e4, sid, { offerId });
      if (rnd() < 0.72) push('copy', ts + 15e4, sid, { offerId });
      if (rnd() < 0.55) push('click', ts + 18e4, sid, { offerId });
    }
  }
  push('report', t - 5 * HOUR, 'srep', { offerId: offerIds[2] });
  return ev;
}
