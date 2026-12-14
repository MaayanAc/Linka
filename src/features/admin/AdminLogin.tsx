import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { latest, useData } from '../../data/DataContext';
import { useToast } from '../../components/ui/Toast';
import { isAdmin } from '../../domain/selectors';
import { log } from '../../domain/useActions';
import { ls, ss } from '../../lib/storage';
import { bioRegister, bioVerify, getBio } from './biometric';

const waitFor = (fn: () => boolean, ms = 2500) =>
  new Promise<void>((r) => {
    const t0 = Date.now();
    const i = setInterval(() => {
      if (fn() || Date.now() - t0 > ms) {
        clearInterval(i);
        r();
      }
    }, 50);
  });

/** כניסת מנהלות: סיסמה, ואחר כך אפשר להפעיל כניסה ביומטרית במכשיר */
export function AdminLogin({ onOk }: { onOk: () => void }) {
  const { me, store, mode } = useData();
  const toast = useToast();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [bio, setBio] = useState(getBio());
  const em = ls.get('linka.rememberEmail', '');

  const ok = (method: string) => {
    ss.set('linka.adminOk', 1);
    log('admin_login', { method });
    onOk();
    nav('/admin');
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setErr('');
    setBusy(true);
    try {
      await store.signIn(d.email, d.pass);
      ls.set('linka.rememberEmail', d.remember ? d.email.trim() : '');
      // ב-Firebase התפקיד נטען רגע אחרי ההתחברות
      await waitFor(() => isAdmin(latest.current?.me ?? null));
      if (!isAdmin(latest.current?.me ?? null)) throw new Error('לחשבון הזה אין הרשאת מנהלת.');
      ok('password');
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function bioLogin() {
    if (!bio) return toast('קודם צריך להיכנס פעם אחת עם סיסמה ולהפעיל כניסה ביומטרית');
    try {
      await bioVerify(bio);
      if (me && me.uid === bio.uid && isAdmin(me)) ok('biometric');
      else toast('החיבור לחשבון פג. יש להיכנס עם סיסמה.');
    } catch {
      toast('האימות הביומטרי בוטל או לא זמין');
    }
  }

  async function enableBio() {
    try {
      await bioRegister(me!.uid, me!.email, me!.name);
      setBio(getBio());
      toast('כניסה ביומטרית הופעלה');
    } catch {
      toast('אי אפשר להפעיל כניסה ביומטרית בדפדפן או בחלון הזה');
    }
  }

  return (
    <section className="band" style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ fontSize: 30 }}>כניסת מנהלות</h1>
        {me && !isAdmin(me) && <div className="alert">החשבון המחובר אינו חשבון מנהלת.</div>}
        <form onSubmit={submit} autoComplete="on">
          <label>שם משתמש (אימייל)<input name="email" type="email" required autoComplete="username" defaultValue={em || me?.email || ''} /></label>
          <label>קוד גישה<input name="pass" type="password" required autoComplete="current-password" /></label>
          <label className="cb"><input type="checkbox" name="remember" defaultChecked={!!em} /> זכור את הכניסה ושמור שם משתמש</label>
          <div className="err">{err}</div>
          <button className="btn pri wide" disabled={busy}>כניסה</button>
        </form>
        <h3 style={{ marginTop: 20 }}>כניסה ביומטרית</h3>
        <p className="note">{bio ? 'כניסה ביומטרית מופעלת במכשיר הזה.' : 'אחרי כניסה אחת עם סיסמה אפשר להפעיל כניסה מהירה עם חיישן המכשיר.'}</p>
        <div className="row">
          <button className="btn sp" onClick={bioLogin}>Face ID</button>
          <button className="btn sp" onClick={bioLogin}>סריקת פנים / ביומטרי Galaxy</button>
        </div>
        {isAdmin(me) && ss.get('linka.adminOk', 0) && !bio ? <button className="btn acc wide" style={{ marginTop: 10 }} onClick={enableBio}>הפעלת כניסה ביומטרית במכשיר הזה</button> : null}
        {mode === 'local' && <p className="note" style={{ marginTop: 14 }}>מצב מקומי: חשבון מנהלת לדוגמה admin@demo.linka עם הסיסמה demo1234. בחיבור ל-Firebase ההרשאה נקבעת לפי תפקיד בחשבון, לא לפי סיסמה קבועה בקוד.</p>}
      </div>
    </section>
  );
}
