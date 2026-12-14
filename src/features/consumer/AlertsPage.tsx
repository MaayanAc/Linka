import { useEffect, useState } from 'react';
import { useData } from '../../data/DataContext';
import { RequireRole } from '../../auth/RequireRole';
import { useToast } from '../../components/ui/Toast';
import { myNotifications, unreadCount } from '../../domain/selectors';
import { TOPICS, defPrefs } from '../../lib/constants';
import { fmtDate } from '../../lib/utils';
import type { Topic } from '../../types';

function Alerts() {
  const { db, me, store } = useData();
  const toast = useToast();
  const list = myNotifications(db, me);
  const [seen] = useState(me!.seenAt || 0);
  const p = me!.prefs || defPrefs();
  const unread = unreadCount(db, me);
  const [perm, setPerm] = useState<string>('Notification' in window ? Notification.permission : 'unsupported');

  // סימון כנקרא אחרי שנייה וחצי בעמוד
  useEffect(() => {
    if (!unread) return;
    const t = setTimeout(() => store.saveProfile({ seenAt: Date.now() }), 1500);
    return () => clearTimeout(t);
  }, [unread, store]);

  async function askPush() {
    try {
      const r = await Notification.requestPermission();
      setPerm(r);
      toast(r === 'granted' ? 'התראות Push אושרו' : 'ההתראות לא אושרו');
    } catch {
      toast('הדפדפן או החלון הזה לא מאפשרים התראות Push');
    }
  }

  return (
    <section className="band two">
      <div>
        <h1>התראות</h1>
        {list.length ? (
          <div className="stack2">
            {list.slice(0, 60).map((n) => (
              <div key={n.id} className="card" style={n.ts > seen ? { borderColor: 'var(--acc)' } : undefined}>
                <b>{n.title}</b><div>{n.body}</div><div className="meta">{fmtDate(n.ts)}</div>
              </div>
            ))}
          </div>
        ) : <div className="card empty">אין התראות עדיין.</div>}
      </div>
      <div>
        <div className="card">
          <h2>העדפות התראה</h2>
          <form onSubmit={(e) => e.preventDefault()}>
            {(Object.entries(TOPICS) as [Topic, string][]).map(([k, v]) => (
              <label key={k} className="cb">
                <input type="checkbox" checked={!!p[k]} onChange={(e) => { store.saveProfile({ prefs: { ...p, [k]: e.target.checked } }); toast('ההעדפות נשמרו'); }} /> {v}
              </label>
            ))}
          </form>
          <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '16px 0' }} />
          <h3>התראות Push למכשיר</h3>
          <p className="meta">
            {perm === 'granted' ? 'התראות Push מאושרות במכשיר הזה.' : perm === 'denied' ? 'ההתראות חסומות בדפדפן. אפשר לאשר אותן בהגדרות האתר.' : perm === 'unsupported' ? 'הדפדפן הזה לא תומך בהתראות Push.' : 'אשרו התראות כדי לקבל עדכונים גם כשהאתר פתוח ברקע.'}
          </p>
          {perm === 'default' && <button className="btn acc" onClick={askPush}>אישור התראות Push</button>}
        </div>
      </div>
    </section>
  );
}

export function AlertsPage() {
  return <RequireRole loginMsg="ההתראות זמינות למשתמשים רשומים"><Alerts /></RequireRole>;
}
