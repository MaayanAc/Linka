import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useData } from '../data/DataContext';
import { myNotifications } from '../domain/selectors';
import { logVisit } from '../domain/useActions';
import { Welcome } from '../features/consumer/Welcome';
import { Header } from './Header';
import { Footer } from './Footer';

/** מציג התראת דפדפן על התראות חדשות (כשהמשתמש אישר Push) */
function usePushNotifier() {
  const { db, me } = useData();
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!me) {
      seen.current = null;
      return;
    }
    const l = myNotifications(db, me);
    if (!seen.current) {
      seen.current = new Set(l.map((n) => n.id));
      return;
    }
    l.filter((n) => !seen.current!.has(n.id)).forEach((n) => {
      seen.current!.add(n.id);
      try {
        if ('Notification' in window && Notification.permission === 'granted') new Notification(n.title, { body: n.body });
      } catch {
        /* ignore */
      }
    });
  }, [db, me]);
}

export function Layout() {
  const { pathname } = useLocation();
  usePushNotifier();
  useEffect(() => {
    logVisit();
  }, []);
  useEffect(() => {
    scrollTo(0, 0);
  }, [pathname]);
  // מסך הפתיחה עם בחירת סוג המשתמש: חובה להירשם או להתחבר כדי להיכנס לאתר
  const { me } = useData();
  const gated = !me && pathname !== '/admin';
  return (
    <>
      <div id="bg" aria-hidden="true"><i /><i /><i /><i /></div>
      <Header />
      <main><Outlet /></main>
      <Footer />
      {gated && (
        <div className="modal gate">
          <div className="sheet" role="dialog" aria-modal="true" aria-label="הרשמה ל-LINKA">
            <Welcome />
          </div>
        </div>
      )}
    </>
  );
}
