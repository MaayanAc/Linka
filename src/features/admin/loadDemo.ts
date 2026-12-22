import type { Doc } from '../../data/DataStore';
import { seed } from '../../data/seed';
import type { CollectionName } from '../../types';

type Add = (c: CollectionName, d: Doc) => Promise<string>;

/** כותב רשימת מסמכים בקבוצות, כדי לא לשלוח אלפי בקשות בבת אחת */
async function writeAll(add: Add, col: CollectionName, docs: Doc[], onStep: () => void) {
  for (let i = 0; i < docs.length; i += 200) {
    await Promise.all(docs.slice(i, i + 200).map((d) => add(col, d)));
    onStep();
  }
}

/**
 * יומן האירועים הוא להוספה בלבד: חוקי האבטחה לא מאפשרים לאף אחד, גם לא למנהלת, לשנות אירוע קיים.
 * לכן בטעינה חוזרת מדלגים על אירועי דמו שכבר נמצאים במסד.
 */
async function addNewEvents(add: Add, events: Doc[], existing: Set<string>, onStep: () => void) {
  const addIfNew = (c: CollectionName, d: Doc) =>
    add(c, d).catch((e) => {
      // אירוע ישן שלא נטען לדאשבורד (מעל 60 יום) אבל כבר קיים במסד
      if ((e as { code?: string }).code === 'permission-denied') return d.id || '';
      throw e;
    });
  await writeAll(addIfNew, 'events', events.filter((d) => !d.id || !existing.has(d.id)), onStep);
}

/** כותב את כל נתוני הדמו. existingEvents: מזהי האירועים שכבר נמצאים במסד */
export async function loadDemo(add: Add, existingEvents: Set<string>, step: () => void) {
  const { db } = seed();
  const t = Date.now();
  // ב-Firebase אין את חשבונות הדוגמה, ולכן המותגים והמשפיעניות לא משויכים לאף משתמשת
  const brands = db.brands.map((b) => ({ ...b, ownerUid: null }));
  const infs = db.influencers.map((i) => ({ ...i, ownerUid: null }));
  // הטבה שכבר פגה לא נשמרת (חוקי האבטחה מאפשרים ליצור רק הטבה בתוקף)
  const offers = db.offers.filter((o) => o.end > t);
  const ids = new Set(offers.map((o) => o.id));
  const secrets = db.offer_secrets.filter((s) => ids.has(s.id));
  await writeAll(add, 'brands', brands, step);
  await writeAll(add, 'influencers', infs, step);
  await writeAll(add, 'offers', offers as unknown as Doc[], step);
  await writeAll(add, 'offer_secrets', secrets as unknown as Doc[], step);
  await writeAll(add, 'missing_searches', db.missing_searches as unknown as Doc[], step);
  await addNewEvents(add, db.events as unknown as Doc[], existingEvents, step);
}
