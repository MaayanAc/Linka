import { useState } from 'react';
import { useData } from '../../data/DataContext';
import { useModal } from '../../components/ui/Modal';
import { activeOffers, fairRows, isAdmin } from '../../domain/selectors';
import { log, useActions } from '../../domain/useActions';
import { ADMIN_LOGIN_REQUIRED, EVENT_NAMES } from '../../lib/constants';
import { useOpenForm } from '../useOpenForm';
import { ss } from '../../lib/storage';
import { fmtDate } from '../../lib/utils';
import { AdminLogin } from './AdminLogin';
import { DemoDataButton } from './DemoData';
import { Overview } from './dashboard/Overview';
import { buildCsv, downloadCsv, type CsvKind } from './csv';

/** לשונית "שוויוניות ויומן": בקרת שוויוניות, מותגים מבוקשים ויומן אירועים */
function FairnessAndLog() {
  const { db } = useData();
  const { open } = useModal();
  const { copy } = useActions();
  const fr = fairRows(db), flagged = fr.filter((r) => r.flag);
  const ms = db.missing_searches.slice().sort((a, b) => (b.count || 0) - (a.count || 0));
  const ev = db.events.slice().sort((a, b) => b.ts - a.ts).slice(0, 150);
  const pend = db.offers.filter((o) => o.status === 'pending');

  function csv(kind: CsvKind) {
    const text = buildCsv(db, kind);
    downloadCsv(text, kind);
    log('export', { kind });
    open(
      <>
        <h2>ייצוא CSV</h2>
        <p className="meta">אם ההורדה לא התחילה, אפשר להעתיק את הנתונים ולהדביק בגיליון.</p>
        <textarea readOnly style={{ minHeight: 200, direction: 'ltr', fontSize: 13 }} value={text} />
        <button className="btn pri wide" onClick={() => copy(text)}>העתקת הנתונים</button>
      </>,
    );
  }

  return (
    <>
      <p className="meta">{db.brands.length} מותגים · {db.influencers.length} משפיעניות · {activeOffers(db).length} הטבות פעילות · {pend.length} ממתינות לאישור · {ms.filter((m) => !m.resolvedBrandId).length} מותגים מבוקשים</p>
      {flagged.length > 0 && <div className="alert"><b>התראת שוויוניות:</b> פער חריג בהופעות במקום הראשון אצל {flagged.map((r) => r.i.name).join(', ')}. כדאי לבדוק את מנגנון האקראיות.</div>}

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="row"><h2 className="sp">בקרת שוויוניות</h2><button className="btn sm" onClick={() => csv('fairness')}>הורדת CSV</button></div>
        <p className="note">חשיפה נספרת פעם אחת לכל כרטיס בכל כניסה לעמוד מותג. פער מסומן כשאחוז ההופעות במקום הראשון גבוה פי 2 או נמוך פי 2 מהממוצע, אחרי 20 חשיפות לפחות.</p>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>משפיענית</th><th>חשיפות כרטיס</th><th>הופעות במקום #1</th><th>שיעור #1</th><th>מצב</th></tr></thead>
            <tbody>
              {fr.map((r) => (
                <tr key={r.i.id}>
                  <td data-l="משפיענית">{r.i.name}</td>
                  <td data-l="חשיפות כרטיס" className="n">{r.imp}</td>
                  <td data-l="הופעות במקום #1" className="n">{r.first}</td>
                  <td data-l="שיעור #1" className="n">{r.imp ? Math.round(r.rate * 100) + '%' : '—'}</td>
                  <td data-l="מצב">{r.flag ? <span className="badge b-rejected">פער חריג</span> : <span className="badge b-active">תקין</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="two">
        <div className="card">
          <div className="row"><h2 className="sp">מותגים מבוקשים שטרם הצטרפו</h2><button className="btn sm" onClick={() => csv('missing')}>CSV</button></div>
          {ms.length ? (
            <table>
              <thead><tr><th>חיפוש</th><th>פעמים</th><th>ביקשו עדכון</th></tr></thead>
              <tbody>
                {ms.map((m) => (
                  <tr key={m.id}>
                    <td>{m.term}{m.resolvedBrandId && <> <span className="badge b-active">הצטרף</span></>}</td>
                    <td className="n">{m.count || 0}</td>
                    <td className="n">{(m.notifyUids || []).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="meta">אין חיפושים ללא תוצאות.</p>}
        </div>
        <div className="card">
          <div className="row"><h2 className="sp">יומן אירועים</h2><button className="btn sm" onClick={() => csv('events')}>CSV</button><button className="btn sm" onClick={() => csv('offers')}>CSV הטבות</button></div>
          <div className="ev">
            {ev.length ? ev.map((e) => (
              <div key={e.id}><time>{fmtDate(e.ts)}</time><span><b>{EVENT_NAMES[e.type] || e.type}</b> {e.email || 'אורח'}</span></div>
            )) : <p className="meta">אין אירועים עדיין.</p>}
          </div>
        </div>
      </div>
    </>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<'overview' | 'fair'>('overview');
  const openForm = useOpenForm();
  return (
    <section className="band">
      <h1>לוח בקרה</h1>
      {!ADMIN_LOGIN_REQUIRED && <p className="note">גישה פתוחה בלי התחברות (שלב פיתוח). לפני העלייה לאוויר משנים את ADMIN_LOGIN_REQUIRED ל-true.</p>}
      <div className="row" style={{ margin: '12px 0 18px' }}>
        <button className="btn sm" onClick={() => openForm('brand-admin')}>+ הוספת מותג</button>
        <button className="btn sm" onClick={() => openForm('inf-new')}>+ הוספת משפיענית</button>
        <button className="btn sm" onClick={() => openForm('offer-admin')}>+ הוספת קוד קופון</button>
        <DemoDataButton />
      </div>
      <div className="tabs" role="tablist" style={{ maxWidth: 420 }}>
        <button role="tab" className={tab === 'overview' ? 'on' : ''} onClick={() => setTab('overview')}>סקירה</button>
        <button role="tab" className={tab === 'fair' ? 'on' : ''} onClick={() => setTab('fair')}>שוויוניות ויומן</button>
      </div>
      {tab === 'overview' ? <Overview /> : <FairnessAndLog />}
    </section>
  );
}

/**
 * לוח בקרה למנהלת. כש-ADMIN_LOGIN_REQUIRED פעיל, נדרש גם תפקיד admin וגם כניסה דרך מסך "כניסת מנהלות".
 */
export function AdminDashboard() {
  const { me } = useData();
  const [ok, setOk] = useState(!!ss.get('linka.adminOk', 0));
  if (!ADMIN_LOGIN_REQUIRED) return <Dashboard />;
  if (!isAdmin(me) || !ok) return <AdminLogin onOk={() => setOk(true)} />;
  return <Dashboard />;
}
