import { useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useData } from '../data/DataContext';
import { useRoles } from '../auth/roles';
import { useOpenLogin } from '../auth/useRequireLogin';
import { useModal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { Logo } from '../components/ui/Logo';
import { unreadCount } from '../domain/selectors';
import { ss } from '../lib/storage';
import { ADMIN_LOGIN_REQUIRED } from '../lib/constants';
import { About } from '../features/consumer/About';
import { useOpenForm, type FormName } from '../features/useOpenForm';

/** פעולות מהירות לפי התפקיד של המשתמש */
function quickActions(has: (r: 'admin' | 'brand' | 'influencer') => boolean): [FormName, string][] {
  if (has('admin')) return [['brand-new', '+ הוספת מותג'], ['inf-new', '+ הוספת משפיענית'], ['offer-admin', '+ הוספת קוד קופון']];
  const qa: [FormName, string][] = [];
  if (has('brand')) qa.push(['offer-brand', '+ הוספת קוד קופון'], ['brand-inf', '+ הוספת משפיענית למותג']);
  if (has('influencer')) qa.push(['offer-inf', '+ הוספת קוד קופון (משפיענית)']);
  return qa;
}

export function Header() {
  const { db, me, store } = useData();
  const { has } = useRoles();
  const openLogin = useOpenLogin();
  const openForm = useOpenForm();
  const { open } = useModal();
  const toast = useToast();
  const nav = useNavigate();
  const menu = useRef<HTMLDetailsElement>(null);
  const n = unreadCount(db, me);
  const qa = quickActions(has);
  const closeMenu = () => menu.current?.removeAttribute('open');

  async function logout() {
    closeMenu();
    await store.signOut();
    ss.set('linka.adminOk', 0);
    nav('/');
    toast('התנתקת');
  }

  return (
    <header>
      <div className="hrow">
        <Link className="logo" to="/" aria-label="LINKA דף הבית"><Logo /><span>LINKA</span></Link>
        <nav aria-label="ניווט ראשי">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'on' : '')}>מותגים</NavLink>
          <NavLink to="/favorites" className={({ isActive }) => (isActive ? 'on' : '')}>מועדפים</NavLink>
          <a href="#" onClick={(e) => { e.preventDefault(); open(<About />); }}>אודות</a>
          {!ADMIN_LOGIN_REQUIRED && <NavLink to="/admin" className={({ isActive }) => (isActive ? 'on' : '')}>לוח בקרה</NavLink>}
        </nav>
        <div className="hend">
          {me ? (
            <>
              <Link className="btn bell" to="/alerts" aria-label={`התראות${n ? `, ${n} חדשות` : ''}`}>🔔{n > 0 && <b>{n}</b>}</Link>
              <details className="menu" ref={menu}>
                <summary className="btn">{me.name || me.email} ▾</summary>
                <div className="dd" onClick={(e) => (e.target as HTMLElement).closest('a') && closeMenu()}>
                  <Link to="/dashboard/influencer">ממשק משפיענית</Link>
                  <Link to="/dashboard/brand">ממשק מותג</Link>
                  {has('admin') && <Link to="/admin">לוח בקרה למנהלת</Link>}
                  <Link to="/alerts">התראות והעדפות</Link>
                  <button onClick={logout}>התנתקות</button>
                </div>
              </details>
            </>
          ) : (
            <button className="btn pri" onClick={() => openLogin()}>התחברות / הרשמה</button>
          )}
        </div>
      </div>
      {qa.length > 0 && (
        <div className="qbar">{qa.map(([f, l]) => <button key={f} className="btn sm" onClick={() => openForm(f)}>{l}</button>)}</div>
      )}
    </header>
  );
}
