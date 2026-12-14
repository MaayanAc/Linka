import type { Brand } from '../types';
import { lev, norm } from './utils';

/** חיפוש מותג בעברית או באנגלית, כולל סבילות לשגיאות הקלדה */
export function matchBrands(brands: Brand[], q: string): Brand[] {
  const n = norm(q);
  if (!n) return brands.slice();
  const out: [number, Brand][] = [];
  for (const b of brands) {
    let best = 99;
    for (const name of [b.name, b.nameEn]) {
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
