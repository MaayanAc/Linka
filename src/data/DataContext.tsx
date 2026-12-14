import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Db, Me } from '../types';
import { hasFirebase } from '../lib/firebase';
import { myTargets } from '../domain/selectors';
import type { DataStore } from './DataStore';
import { LocalStore } from './LocalStore';

export interface DataState {
  db: Db;
  me: Me | null;
  store: DataStore;
  mode: 'local' | 'firebase';
  /** הודעה אם החיבור ל-Firebase נכשל ועברנו למצב מקומי */
  fallback: boolean;
}

const Ctx = createContext<DataState | null>(null);

/** המצב העדכני ביותר, לשימוש בפעולות שרצות אחרי await (למשל אחרי התחברות) */
export const latest: { current: DataState | null } = { current: null };

/** טוען את FirebaseStore רק כשיש הגדרות, כדי שבמצב מקומי לא נוריד את ספריית Firebase */
async function createStore(): Promise<DataStore> {
  if (!hasFirebase) return new LocalStore();
  const { FirebaseStore } = await import('./FirebaseStore');
  return new FirebaseStore();
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      let store = await createStore();
      let fallback = false;
      const emit = (db: Db, me: Me | null) => {
        if (alive) setState({ db, me, store, mode: store.mode, fallback });
      };
      try {
        await store.init(emit);
      } catch (e) {
        console.warn(e);
        store = new LocalStore();
        fallback = true;
        await store.init(emit);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // האזנה להתראות לפי התפקידים של המשתמש
  useEffect(() => {
    if (state) state.store.syncTargets(myTargets(state.db, state.me));
  }, [state]);

  latest.current = state;
  if (!state) return <div className="loading">טוען את LINKA…</div>;
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useData() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useData must be used inside <DataProvider>');
  return v;
}

/** מחזיר את השעה הנוכחית ומתעדכן כל כמה שניות (לסינון הטבות שפג תוקפן) */
export function useNow(ms = 5000) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return useMemo(() => t, [t]);
}
