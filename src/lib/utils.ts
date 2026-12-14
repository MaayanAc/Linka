/** פונקציות עזר כלליות, בלי תלות ב-React או ב-Firebase */

export const now = () => Date.now();
export const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const initials = (s: string | undefined) =>
  String(s || '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');

/** נרמול טקסט לחיפוש: אותיות קטנות, בלי רווחים וסימני פיסוק */
export const norm = (s: string | undefined) => String(s || '').toLowerCase().replace(/[\s'"׳״\-_.]/g, '');

type Obj = Record<string, unknown>;
export const getPath = (o: unknown, p: string): unknown =>
  p.split('.').reduce<unknown>((a, k) => (a == null ? a : (a as Obj)[k]), o);

export function setPath(o: Obj, p: string, v: unknown) {
  const ks = p.split('.');
  let t = o;
  ks.slice(0, -1).forEach((k) => {
    if (typeof t[k] !== 'object' || !t[k]) t[k] = {};
    t = t[k] as Obj;
  });
  t[ks[ks.length - 1]] = v;
}

/** 'a.b' + v => { a: { b: v } } */
export const nest = (p: string, v: unknown): Obj => {
  const o: Obj = {};
  setPath(o, p, v);
  return o;
};

export const fmtDate = (t: number) =>
  new Date(t).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

export const toLocalInput = (t: number) => {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

/** מחלץ שם משתמש מקישור אינסטגרם/טיקטוק או מ-@handle */
export const handle = (s: string | undefined) =>
  String(s || '').trim()
    .replace(/^https?:\/\/(www\.)?(instagram\.com|tiktok\.com)\/?/i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');

export const validUrl = (u: string | undefined) => /^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(String(u || '').trim());

/** מרחק לוונשטיין: כמה שינויי אותיות מפרידים בין שתי מילים */
export function lev(a: string, b: string) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
}

export function fmtLeft(ms: number) {
  if (ms <= 0) return 'פג תוקף';
  const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
  const p = (n: number) => String(n).padStart(2, '0');
  const hms = `${p(Math.floor((s % 86400) / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
  return d ? `${d} ${d === 1 ? 'יום' : 'ימים'} ${hms}` : hms;
}
