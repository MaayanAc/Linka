import type { Brand, Influencer } from '../types';
import { lev, norm } from './utils';

/** חיפוש מותג בעברית או באנגלית (וגם לפי קטגוריה), כולל סבילות לשגיאות הקלדה */
export function matchBrands(brands: Brand[], q: string): Brand[] {
  return fuzzy(brands, q, (b) => [b.name, b.nameEn, b.category]);
}

/** חיפוש משפיענית לפי שם, תחום התמחות או קטגוריה */
export function matchInfluencers(infs: Influencer[], q: string): Influencer[] {
  return fuzzy(infs, q, (i) => [i.name, i.niche, i.category]);
}

function fuzzy<T>(items: T[], q: string, names: (x: T) => (string | undefined)[]): T[] {
  const n = norm(q);
  if (!n) return items.slice();
  const out: [number, T][] = [];
  for (const b of items) {
    let best = 99;
    for (const name of names(b)) {
      const v = norm(name);
      if (!v) continue;
      if (v.includes(n)) best = Math.min(best, v.startsWith(n) ? 0 : 1);
      else {
        const d = Math.min(lev(n, v), ...[-1, 0, 1, 2].map((k) => lev(n, v.slice(0, n.length + k))));
        const tol = n.length <= 3 ? 0 : n.length <= 5 ? 1 : 2;
        if (d <= tol) best = Math.min(best, 2 + d);
      }
    }
    if (best < 99) out.push([best, b]);
  }
  return out.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

export const missId = (t: string) => 'm-' + norm(t).replace(/\//g, '_').slice(0, 120);
