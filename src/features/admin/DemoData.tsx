import { useState } from 'react';
import { useData } from '../../data/DataContext';
import { useToast } from '../../components/ui/Toast';
import { loadDemo } from './loadDemo';

/**
 * טעינת נתוני הדמו (אותם מותגים, משפיעניות, קופונים וסטטיסטיקות של המצב המקומי) ל-Firebase.
 * שימושי לראיונות משתמשים. אפשר ללחוץ שוב בלי ליצור כפילויות: כל מסמך נכתב עם מזהה קבוע.
 * מופיע רק כשהאתר מחובר ל-Firebase, ורק מנהלת יכולה לכתוב (לפי firestore.rules).
 */
export function DemoDataButton() {
  const { store, db: live } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState('');
  if (store.mode !== 'firebase') return null;

  async function load() {
    if (!window.confirm('לטעון נתוני דמו (מותגים, משפיעניות, קופונים וסטטיסטיקות) למסד הנתונים האמיתי?')) return;
    try {
      let n = 0;
      await loadDemo(store.add.bind(store), new Set(live.events.map((e) => e.id)), () => setBusy(`טוען… ${++n}`));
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
