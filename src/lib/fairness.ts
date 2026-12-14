import { ss } from './storage';

/** ערבוב הוגן (Fisher-Yates) עם מספרים אקראיים קריפטוגרפיים */
export function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const r = new Uint32Array(1);
    crypto.getRandomValues(r);
    const j = r[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * סדר אקראי שנשאר קבוע לאורך הכניסה (session) ומתחלף בכניסה הבאה.
 * פריטים חדשים נכנסים למקום אקראי בלי לשבש את הסדר הקיים.
 */
export function sessionOrder(key: string, ids: string[]): string[] {
  let ord = ss.get<string[] | null>('linka.ord.' + key, null);
  if (!ord) ord = shuffle(ids.slice());
  else {
    ord = ord.filter((id) => ids.includes(id));
    ids.forEach((id) => {
      if (!ord!.includes(id)) ord!.splice(Math.floor(Math.random() * (ord!.length + 1)), 0, id);
    });
  }
  ss.set('linka.ord.' + key, ord);
  return ord;
}
