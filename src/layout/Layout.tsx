import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useData } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { myNotifications } from '../domain/selectors';
import { ls } from '../lib/storage';
import { logVisit } from '../domain/useActions';
import { About } from '../features/consumer/About';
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
  const { open } = useModal();
  const { pathname } = useLocation();
  usePushNotifier();
  useEffect(() => {
    logVisit();
  }, []);
  useEffect(() => {
    scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!ls.get('linka.aboutSeen', 0)) {
      ls.set('linka.aboutSeen', 1);
      open(<About />);
    }
  }, [open]);
  return (
    <>
      <div id="bg" aria-hidden="true"><i /><i /><i /><i /></div>
      <Header />
      <main><Outlet /></main>
      <Footer />
    </>
  );
}
