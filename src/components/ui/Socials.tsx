import type { Influencer } from '../../types';
import { handle } from '../../lib/utils';

export function Socials({ inf }: { inf?: Influencer }) {
  if (!inf) return null;
  const ig = handle(inf.instagram), tt = handle(inf.tiktok);
  return (
    <div className="soc">
      {ig && <a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener">אינסטגרם <bdi dir="ltr">@{ig}</bdi></a>}
      {tt && <a href={`https://www.tiktok.com/@${tt}`} target="_blank" rel="noopener">טיקטוק <bdi dir="ltr">@{tt}</bdi></a>}
    </div>
  );
}

const IG = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" /></svg>
);
const TT = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.6 2.6 2.4 4.2 5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);

/**
 * כפתורי רשתות חברתיות בעמוד פרופיל. כפתור עם קישור נפתח בלשונית חדשה.
 * בלי קישור מוצג כפתור לא פעיל עם הכיתוב "פרופיל לדוגמה" (לא ממציאים כתובות).
 * כדי להוסיף רשת בעתיד: להוסיף שורה למערך NETS.
 */
export function SocialButtons({ instagram, tiktok, hideEmpty }: { instagram?: string; tiktok?: string; hideEmpty?: boolean }) {
  const NETS: [string, string, string, typeof IG][] = [
    ['אינסטגרם', 'לעמוד האינסטגרם', handle(instagram) && `https://instagram.com/${handle(instagram)}`, IG],
    ['טיקטוק', 'לעמוד הטיקטוק', handle(tiktok) && `https://www.tiktok.com/@${handle(tiktok)}`, TT],
  ];
  return (
    <div className="row socbtns">
      {NETS.map(([net, label, url, icon]) =>
        url ? (
          <a key={net} className="btn sm" href={url} target="_blank" rel="noopener">{icon} {label} ↗</a>
        ) : hideEmpty ? null : (
          <button key={net} className="btn sm" disabled title={`אין עדיין קישור ל${net}`}>{icon} {net}: פרופיל לדוגמה</button>
        ),
      )}
    </div>
  );
}
