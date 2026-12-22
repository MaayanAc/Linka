import type { Brand, Influencer } from '../../types';
import { initials } from '../../lib/utils';

/** תמונת פרופיל עגולה. בלי תמונה: ראשי התיבות של השם */
export function InfAvatar({ inf, size = 52, name }: { inf?: Influencer; size?: number; name?: string }) {
  const n = inf?.name || name || '';
  const st = { width: size, height: size, fontSize: Math.round(size / 3) };
  if (inf?.photo) return <img className="av" style={st} src={inf.photo} alt={n} loading="lazy" />;
  return <span className="av" style={st} aria-hidden="true">{initials(n)}</span>;
}

/** לוגו מותג. בלי קובץ לוגו מוצג שם המותג בעיצוב טקסטואלי (לא ממציאים לוגו) */
export function BrandLogo({ b, size = 56 }: { b: Brand; size?: number }) {
  const st = { width: size, height: size };
  if (b.logo) return <img className="blogo" style={st} src={b.logo} alt={b.name} loading="lazy" />;
  const txt = b.nameEn || b.name;
  return <div className="blogo txt" style={{ ...st, fontSize: Math.max(10, Math.min(size / 3, (size * 1.6) / Math.max(txt.length, 1))) }} aria-hidden="true"><span dir="auto">{txt}</span></div>;
}
