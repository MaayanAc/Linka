import { Link } from 'react-router-dom';
import type { Influencer } from '../../types';
import { useData } from '../../data/DataContext';
import { activeOffers } from '../../domain/selectors';
import { InfAvatar } from '../../components/ui/Avatar';
import { FavButton } from './FavButton';

/** כרטיס משפיענית בדף הבית: תמונה עגולה, שם, תחום ומספר הקופונים */
export function InfluencerCard({ i }: { i: Influencer }) {
  const { db } = useData();
  const n = activeOffers(db).filter((o) => o.influencerId === i.id).length;
  return (
    <article className="card bcard icard">
      <div className="bhead">
        <Link to={`/influencer/${i.id}`} aria-label={i.name}><InfAvatar inf={i} size={64} /></Link>
        <div className="sp">
          <h3><Link to={`/influencer/${i.id}`}>{i.name}</Link></h3>
          <div className="meta">{i.niche || i.category || 'משפיענית'}</div>
        </div>
        <FavButton kind="influencers" id={i.id} compact />
      </div>
      <div className="meta">{n ? `${n} קודי קופון` : 'אין כרגע קודים פעילים'}</div>
      <Link className="btn pri sm" to={`/influencer/${i.id}`}>לפרופיל ולקופונים</Link>
    </article>
  );
}
