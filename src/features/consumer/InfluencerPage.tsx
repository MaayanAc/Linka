import { Link, useParams } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { activeOffers, byId } from '../../domain/selectors';
import { sessionOrder } from '../../lib/fairness';
import { InfAvatar, BrandLogo } from '../../components/ui/Avatar';
import { BackButton } from '../../components/ui/BackButton';
import { SocialButtons } from '../../components/ui/Socials';
import type { Brand } from '../../types';
import { FavButton } from './FavButton';
import { CouponCard } from './CouponCard';

/** עמוד הפרופיל של משפיענית: תמונה, תחום, ביו, רשתות, מותגים וקופונים */
export function InfluencerPage() {
  const { id = '' } = useParams();
  const { db } = useData();
  const t = useNow();
  const i = byId(db, 'influencers', id);
  if (!i) return <div className="card empty band">הפרופיל לא נמצא. <Link to="/">לדף הבית</Link></div>;
  const l = activeOffers(db, t).filter((o) => o.influencerId === id);
  const ord = sessionOrder('i-' + id, l.map((o) => o.id)).map((x) => l.find((o) => o.id === x)).filter((o) => !!o);
  const brandIds = [...new Set([...(i.brandIds || []), ...l.map((o) => o.brandId)])];
  const brands = brandIds.map((b) => byId(db, 'brands', b)).filter((b): b is Brand => !!b);
  return (
    <div className="page-in">
      <BackButton />
      <section className="band card profile">
        <InfAvatar inf={i} size={132} />
        <div className="sp">
          <h1>{i.name}</h1>
          {(i.niche || i.category) && <div className="badge">{i.niche || i.category}</div>}
          {i.bio && <p className="sub">{i.bio}</p>}
          <SocialButtons instagram={i.instagram} tiktok={i.tiktok} />
          <div className="row" style={{ marginTop: 10 }}><FavButton kind="influencers" id={i.id} /></div>
        </div>
      </section>

      {brands.length > 0 && (
        <section className="band">
          <h2>מותגים</h2>
          <div className="mini">
            {brands.map((b) => (
              <Link key={b.id} className="card minicard" to={`/brand/${b.id}`}>
                <BrandLogo b={b} size={48} />
                <span><b>{b.name}</b><br /><small className="meta">{b.category}</small></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2>קודי קופון</h2>
      {ord.length ? <div className="grid">{ord.map((o) => <CouponCard key={o.id} o={o} />)}</div> : <div className="card empty">אין כרגע הטבות פעילות.</div>}
    </div>
  );
}
