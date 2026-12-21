import { useState } from 'react';
import { useData } from '../../data/DataContext';
import { useToast } from '../../components/ui/Toast';
import type { Doc } from '../../data/DataStore';
import { seed } from '../../data/seed';
import type { CollectionName } from '../../types';

/** כותב רשימת מסמכים בקבוצות, כדי לא לשלוח אלפי בקשות בבת אחת */
async function writeAll(add: (c: CollectionName, d: Doc) => Promise<string>, col: CollectionName, docs: Doc[], onStep: () => void) {
  for (let i = 0; i < docs.length; i += 200) {
    await Promise.all(docs.slice(i, i + 200).map((d) => add(col, d)));
    onStep();
  }
}

/**
 * טעינת נתוני הדמו (אותם מותגים, משפיעניות, קופונים וסטטיסטיקות של המצב המקומי) ל-Firebase.
 * שימושי לראיונות משתמשים. אפשר ללחוץ שוב בלי ליצור כפילויות: כל מסמך נכתב עם מזהה קבוע.
 * מופיע רק כשהאתר מחובר ל-Firebase, ורק מנהלת יכולה לכתוב (לפי firestore.rules).
 */
export function DemoDataButton() {
  const { store } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState('');
  if (store.mode !== 'firebase') return null;

  async function load() {
    if (!window.confirm('לטעון נתוני דמו (מותגים, משפיעניות, קופונים וסטטיסטיקות) למסד הנתונים האמיתי?')) return;
    const { db } = seed();
    const t = Date.now();
    // ב-Firebase אין את חשבונות הדוגמה, ולכן המותגים והמשפיעניות לא משויכים לאף משתמשת
    const brands = db.brands.map((b) => ({ ...b, ownerUid: null }));
    const infs = db.influencers.map((i) => ({ ...i, ownerUid: null }));
    // הטבה שכבר פגה לא נשמרת (חוקי האבטחה מאפשרים ליצור רק הטבה בתוקף)
    const offers = db.offers.filter((o) => o.end > t);
    const ids = new Set(offers.map((o) => o.id));
    const secrets = db.offer_secrets.filter((s) => ids.has(s.id));
    const add = store.add.bind(store);
    try {
      let n = 0;
      const step = () => setBusy(`טוען… ${++n}`);
      await writeAll(add, 'brands', brands, step);
      await writeAll(add, 'influencers', infs, step);
      await writeAll(add, 'offers', offers as unknown as Doc[], step);
      await writeAll(add, 'offer_secrets', secrets as unknown as Doc[], step);
      await writeAll(add, 'missing_searches', db.missing_searches as unknown as Doc[], step);
      await writeAll(add, 'events', db.events as unknown as Doc[], step);
      toast('נתוני הדמו נטענו');
    } catch (e) {
      toast('הטעינה נכשלה: ' + (e as Error).message);
    } finally {
      setBusy('');
    }
  }

  return (
    <button className="btn sm" disabled={!!busy} onClick={load}>{busy || 'טעינת נתוני דמו'}</button>
  );
}
