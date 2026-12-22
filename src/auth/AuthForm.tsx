import { useState, type FormEvent } from 'react';
import { useData } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { useActions, log } from '../domain/useActions';
import { ls, ss } from '../lib/storage';
import { CATS } from '../lib/constants';
import type { UserType } from '../types';
import { USER_TYPES, checkTypeFields, finishSignup } from './signupByType';

const DEMO: [string, string][] = [['dana', 'צרכנית'], ['noa', 'משפיענית'], ['nora', 'מותג'], ['admin', 'מנהלת']];

/**
 * טופס התחברות / הרשמה בחלון קופץ. after רץ אחרי התחברות מוצלחת.
 * בהרשמה בוחרים סוג משתמש: לקוח/ה, משפיען/ית או בעל/ת עסק, ולכל סוג השדות שלו.
 */
export function AuthForm({ msg, after, signupAs }: { msg?: string; after?: () => void; signupAs?: UserType }) {
  const { store, mode } = useData();
  const { close } = useModal();
  const { checkExpiring } = useActions();
  const [tab, setTab] = useState<'in' | 'up'>(signupAs ? 'up' : 'in');
  const [type, setType] = useState<UserType>(signupAs || 'consumer');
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
        checkTypeFields(type, d);
        await store.signUp(d.email, d.pass, d.name.trim());
        log('signup', { userType: type });
        await finishSignup(type, d);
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
      {tab === 'up' && (
        <div className="types" role="radiogroup" aria-label="סוג משתמש">
          {USER_TYPES.map(([k, l, d, ic]) => (
            <button key={k} type="button" role="radio" aria-checked={type === k} className={'typecard' + (type === k ? ' on' : '')} onClick={() => setType(k)}>
              <span aria-hidden="true">{ic}</span><b>{l}</b><small>{d}</small>
            </button>
          ))}
        </div>
      )}
      <form onSubmit={submit} key={tab}>
        {tab === 'up' && <label>{type === 'business' ? 'השם שלך' : 'שם'}<input name="name" required autoComplete="name" /></label>}
        <label>אימייל<input name="email" type="email" required autoComplete={tab === 'up' ? 'email' : 'username'} defaultValue={ls.get('linka.rememberEmail', '')} /></label>
        <label>סיסמה<input name="pass" type="password" required minLength={6} autoComplete={tab === 'up' ? 'new-password' : 'current-password'} /></label>
        {tab === 'up' && type === 'influencer' && (
          <div className="f2">
            <label>קישור לאינסטגרם (חובה)<input name="instagram" required dir="ltr" placeholder="https://instagram.com/..." /></label>
            <label>קישור לטיקטוק (לא חובה)<input name="tiktok" dir="ltr" placeholder="https://tiktok.com/@..." /></label>
          </div>
        )}
        {tab === 'up' && type === 'business' && (
          <>
            <div className="f2">
              <label>שם העסק<input name="bizName" required /></label>
              <label>קטגוריה<select name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
            </div>
            <label>קישור לאינסטגרם של העסק (חובה)<input name="bizInstagram" required dir="ltr" placeholder="https://instagram.com/..." /></label>
            <label>אתר העסק (אם יש)<input name="website" type="url" dir="ltr" placeholder="https://" /></label>
          </>
        )}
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
