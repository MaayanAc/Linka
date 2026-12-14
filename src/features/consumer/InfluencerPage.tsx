import { useParams } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { activeOffers, byId } from '../../domain/selectors';
import { sessionOrder } from '../../lib/fairness';
import { initials } from '../../lib/utils';
import { Socials } from '../../components/ui/Socials';
import { FavButton } from './FavButton';
import { OfferCard } from './OfferCard';

/** פרופיל ציבורי של משפיענית */
export function InfluencerPage() {
  const { id = '' } = useParams();
  const { db } = useData();
  const t = useNow();
  const i = byId(db, 'influencers', id);
  if (!i) return <div className="card empty band">הפרופיל לא נמצא.</div>;
  const l = activeOffers(db, t).filter((o) => o.influencerId === id);
  const ord = sessionOrder('i-' + id, l.map((o) => o.id)).map((x) => l.find((o) => o.id === x)).filter((o) => !!o);
  return (
    <>
      <section className="band">
        <div className="who">
          <span className="av" style={{ width: 76, height: 76, fontSize: 24 }}>{initials(i.name)}</span>
          <div className="sp"><h1 style={{ margin: 0 }}>{i.name}</h1><Socials inf={i} /></div>
        </div>
        {i.bio && <p className="sub">{i.bio}</p>}
        <div className="row" style={{ marginTop: 14 }}><FavButton kind="influencers" id={i.id} /></div>
      </section>
      {ord.length ? <div className="grid">{ord.map((o) => <OfferCard key={o.id} o={o} showBrand />)}</div> : <div className="card empty">אין כרגע הטבות פעילות.</div>}
    </>
  );
}
