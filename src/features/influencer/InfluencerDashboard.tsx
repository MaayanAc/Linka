import { Link } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { RequireRole } from '../../auth/RequireRole';
import { useRoles } from '../../auth/roles';
import { OfferTable } from '../../components/OfferTable';
import { offerState } from '../../domain/selectors';
import { useOpenForm } from '../useOpenForm';

function NoProfile() {
  const openForm = useOpenForm();
  return (
    <div className="band">
      <div className="card empty">
        <h2>עוד אין לך פרופיל משפיענית</h2>
        <p>פותחים פרופיל בחינם, מעלים קודים לאישור המותגים ורואים נתוני חשיפות, העתקות והקלקות.</p>
        <button className="btn pri" onClick={() => openForm('inf-reg')}>+ הרשמת משפיענית חדשה</button>
      </div>
    </div>
  );
}

function Dashboard() {
  const { db } = useData();
  const t = useNow();
  const { influencer: i } = useRoles();
  const openForm = useOpenForm();
  const mine = db.offers.filter((o) => o.influencerId === i!.id).sort((a, b) => b.createdAt - a.createdAt);
  const sum = (k: 'reveals' | 'copies' | 'clicks') => mine.reduce((s, o) => s + (o.stats?.[k] || 0), 0);
  return (
    <section className="band">
      <h1>שלום {i!.name}</h1>
      <div className="row" style={{ marginBottom: 18 }}>
        <button className="btn pri" onClick={() => openForm('offer-inf')}>+ הוספת קוד קופון</button>
        <Link className="btn" to={`/influencers/${i!.id}`}>לפרופיל הציבורי</Link>
      </div>
      <div className="stats">
        <div className="card stat"><b>{mine.filter((o) => offerState(o, t) === 'active').length}</b>קודים פעילים</div>
        <div className="card stat"><b>{mine.filter((o) => o.status === 'pending').length}</b>ממתינים לאישור</div>
        <div className="card stat"><b>{sum('reveals')}</b>חשיפות קוד</div>
        <div className="card stat"><b>{sum('copies')}</b>העתקות</div>
        <div className="card stat"><b>{sum('clicks')}</b>הקלקות לאתר</div>
      </div>
      <div className="card"><h2>הקודים שלי</h2><OfferTable list={mine} mode="inf" /></div>
    </section>
  );
}

/** ממשק משפיענית: נגיש רק למי שיש לו פרופיל משפיענית */
export function InfluencerDashboard() {
  return (
    <RequireRole role="influencer" loginMsg="ממשק המשפיעניות דורש התחברות" fallback={<NoProfile />}>
      <Dashboard />
    </RequireRole>
  );
}
