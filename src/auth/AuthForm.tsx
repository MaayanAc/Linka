import { useState, type FormEvent } from 'react';
import { useData } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { useActions, log } from '../domain/useActions';
import { ls, ss } from '../lib/storage';

const DEMO: [string, string][] = [['dana', 'צרכנית'], ['noa', 'משפיענית'], ['nora', 'מותג'], ['admin', 'מנהלת']];

/** טופס התחברות / הרשמה בחלון קופץ. after רץ אחרי התחברות מוצלחת */
export function AuthForm({ msg, after }: { msg?: string; after?: () => void }) {
  const { store, mode } = useData();
  const { close } = useModal();
  const { checkExpiring } = useActions();
  const [tab, setTab] = useState<'in' | 'up'>('in');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const done = () => {
    log('login');
    close();
    checkExpiring();
    if (after) setTimeout(after, 250);
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setErr('');
    setBusy(true);
    try {
      if (tab === 'up') {
        if (!d.name?.trim()) throw new Error('חסר שם.');
        await store.signUp(d.email, d.pass, d.name.trim());
        log('signup');
      } else await store.signIn(d.email, d.pass);
      done();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function demo(u: string) {
    try {
      await store.signIn(u + '@demo.linka', 'demo1234');
      if (u === 'admin') ss.set('linka.adminOk', 1);
      done();
    } catch (x) {
      setErr((x as Error).message);
    }
  }

  return (
    <>
      <div className="tabs" role="tablist">
        <button role="tab" className={tab === 'in' ? 'on' : ''} onClick={() => setTab('in')}>התחברות</button>
        <button role="tab" className={tab === 'up' ? 'on' : ''} onClick={() => setTab('up')}>הרשמה חינמית</button>
      </div>
      {msg && <p className="meta">{msg}</p>}
      <form onSubmit={submit} key={tab}>
        {tab === 'up' && <label>שם<input name="name" required autoComplete="name" /></label>}
        <label>אימייל<input name="email" type="email" required autoComplete={tab === 'up' ? 'email' : 'username'} defaultValue={ls.get('linka.rememberEmail', '')} /></label>
        <label>סיסמה<input name="pass" type="password" required minLength={6} autoComplete={tab === 'up' ? 'new-password' : 'current-password'} /></label>
        <div className="err">{err}</div>
        <button className="btn pri wide" disabled={busy}>{tab === 'up' ? 'יצירת חשבון' : 'התחברות'}</button>
      </form>
      {mode === 'local' && (
        <div className="card" style={{ marginTop: 14, background: 'var(--ice)' }}>
          <b>חשבונות לדוגמה (מצב מקומי בלבד)</b>
          <div className="row" style={{ marginTop: 8 }}>
            {DEMO.map(([u, l]) => <button key={u} className="btn sm" onClick={() => demo(u)}>{l}</button>)}
          </div>
        </div>
      )}
    </>
  );
}
