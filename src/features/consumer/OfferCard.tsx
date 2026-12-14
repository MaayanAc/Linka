import { Link } from 'react-router-dom';
import type { Offer } from '../../types';
import { useData } from '../../data/DataContext';
import { byId } from '../../domain/selectors';
import { initials } from '../../lib/utils';
import { Socials } from '../../components/ui/Socials';
import { Timer } from '../../components/ui/Timer';
import { useReveal } from './RevealOffer';

/** כרטיס הטבה "חתום": כל הכרטיסים נראים אותו דבר, הקוד נחשף רק בלחיצה */
export function OfferCard({ o, showBrand }: { o: Offer; showBrand?: boolean }) {
  const { db } = useData();
  const reveal = useReveal();
  const inf = byId(db, 'influencers', o.influencerId), b = byId(db, 'brands', o.brandId);
  const who = inf ? inf.name : b?.name || '';
  return (
    <article className="card offer">
      <div className="who">
        <span className="av" aria-hidden="true">{initials(who)}</span>
        <div>
          <b>{inf ? <Link to={`/influencers/${inf.id}`}>{inf.name}</Link> : `${who} · הטבת המותג`}</b>
          <Socials inf={inf} />
        </div>
      </div>
      {showBrand && b && <div className="meta">מותג: <Link to={`/brands/${b.id}`}>{b.name}</Link></div>}
      <div className="sealed">ההטבה והקוד מוסתרים עד החשיפה</div>
      <div className="tline"><span>תוקף ההטבה</span><Timer end={o.end} /></div>
      <button className="btn pri wide" onClick={() => reveal(o.id)}>חשיפת הטבה וקוד קופון</button>
    </article>
  );
}
