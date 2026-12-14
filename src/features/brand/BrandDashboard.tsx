import { Link } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { RequireRole } from '../../auth/RequireRole';
import { useRoles } from '../../auth/roles';
import { OfferTable } from '../../components/OfferTable';
import { CodeBox } from '../../components/ui/CodeBox';
import { Socials } from '../../components/ui/Socials';
import { byId, fullOffer, offerState } from '../../domain/selectors';
import { useActions } from '../../domain/useActions';
import { TYPES } from '../../lib/constants';
import { fmtDate, initials } from '../../lib/utils';
import { useOpenForm } from '../useOpenForm';
import { useCurrentBrand } from './CurrentBrand';

function NoBrand() {
  const openForm = useOpenForm();
  return (
    <div className="band">
      <div className="card empty">
        <h2>עוד אין לך מותג ב-LINKA</h2>
        <p>פותחים מותג עם קישור לאתר הרשמי, מעלים קודים ומאשרים קודים של משפיעניות.</p>
        <button className="btn pri" onClick={() => openForm('brand-new')}>+ פתיחת מותג חדש</button>
      </div>
    </div>
  );
}

function Dashboard() {
  const { db } = useData();
  const t = useNow();
  const openForm = useOpenForm();
  const { decide } = useActions();
  const { brand: b, list, setBrand } = useCurrentBrand();
  if (!b) return <NoBrand />;
  const all = db.offers.filter((o) => o.brandId === b.id);
  const pend = all.filter((o) => o.status === 'pending');
  const act = all.filter((o) => ['active', 'paused'].includes(offerState(o, t)));
  const hist = all.filter((o) => ['expired', 'rejected'].includes(offerState(o, t)));
  const infs = db.influencers.filter((i) => (i.brandIds || []).includes(b.id));
  return (
    <section className="band">
      <div className="row">
        <h1 className="sp" style={{ margin: 0 }}>{b.name}</h1>
        {list.length > 1 && (
          <label className="cb">מותג:
            <select value={b.id} onChange={(e) => setBrand(e.target.value)}>{list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          </label>
        )}
      </div>
      <div className="row" style={{ margin: '16px 0 22px' }}>
        <button className="btn pri" onClick={() => openForm('offer-brand')}>+ הוספת קוד קופון</button>
        <button className="btn" onClick={() => openForm('brand-inf')}>+ הוספת משפיענית למותג</button>
        <button className="btn" onClick={() => openForm('brand-new')}>+ פתיחת מותג חדש</button>
        <button className="btn" onClick={() => openForm('brand-url')}>עריכת לינק לאתר</button>
      </div>
      <p className="meta">אתר רשמי: <a href={b.url} target="_blank" rel="noopener" dir="ltr">{b.url}</a></p>

      <div className="card inbox" style={{ marginBottom: 18 }}>
        <h2>תיבת אישורים {pend.length > 0 && <span className="badge b-pending">{pend.length} ממתינים</span>}</h2>
        {pend.length ? (
          <div className="stack2">
            {pend.map((o0) => {
              const o = fullOffer(db, o0), inf = byId(db, 'influencers', o.influencerId);
              return (
                <div key={o.id} className="card">
                  <div className="row"><b className="sp">{inf?.name || 'משפיענית'}</b><span className="meta">{fmtDate(o.createdAt)}</span></div>
                  <div className="meta">{TYPES[o.type]} · {o.discount || ''} · עד {fmtDate(o.end)}</div>
                  {o.code && <div style={{ margin: '10px 0' }}><CodeBox code={o.code} small /></div>}
                  {o.link && <div className="meta" dir="ltr">{o.link}</div>}
                  {o.terms && <div className="meta">תנאים: {o.terms}</div>}
                  <div className="row" style={{ marginTop: 10 }}>
                    <button className="btn ok" onClick={() => decide(o.id, true)}>אישור לפרסום</button>
                    <button className="btn no" onClick={() => decide(o.id, false)}>דחייה</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : <p className="meta">אין בקשות ממתינות.</p>}
      </div>

      <div className="card" style={{ marginBottom: 18 }}><h2>קודים פעילים ומושהים</h2><OfferTable list={act} mode="brand" /></div>
      <div className="card" style={{ marginBottom: 18 }}>
        <h2>משפיעניות המותג</h2>
        {infs.length ? infs.map((i) => (
          <div key={i.id} className="who" style={{ marginBottom: 10 }}>
            <span className="av">{initials(i.name)}</span>
            <div><Link to={`/influencers/${i.id}`}><b>{i.name}</b></Link><Socials inf={i} /></div>
          </div>
        )) : <p className="meta">עדיין אין משפיעניות משויכות.</p>}
      </div>
      <div className="card"><h2>היסטוריה (פג תוקף או נדחה)</h2><OfferTable list={hist} mode="brand" /></div>
    </section>
  );
}

/** ממשק מותג: לבעלי מותג (ולמנהלת, שיכולה לנהל כל מותג) */
export function BrandDashboard() {
  const { has } = useRoles();
  return (
    <RequireRole loginMsg="ממשק המותגים דורש התחברות">
      {has('brand') || has('admin') ? <Dashboard /> : <NoBrand />}
    </RequireRole>
  );
}
