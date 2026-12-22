import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { brandOffers, byId } from '../../domain/selectors';
import { log, useActions } from '../../domain/useActions';
import { BrandLogo, InfAvatar } from '../../components/ui/Avatar';
import { BackButton } from '../../components/ui/BackButton';
import { SocialButtons } from '../../components/ui/Socials';
import type { Influencer } from '../../types';
import { FavButton } from './FavButton';
import { CouponCard } from './CouponCard';

/** עמוד המותג: לוגו, קטגוריה, תיאור, אתר רשמי, משפיעניות וקופונים */
export function BrandPage() {
  const { id = '' } = useParams();
  const { db } = useData();
  const t = useNow();
  const { trackImpressions } = useActions();
  const b = byId(db, 'brands', id);
  const list = brandOffers(db, id, t);
  const ready = list.length > 0;
  useEffect(() => {
    if (ready) trackImpressions(id);
  }, [id, ready, trackImpressions]);

  if (!b) return <div className="card empty band">המותג לא נמצא. <Link to="/">לכל המותגים</Link></div>;
  const infIds = [...new Set([...db.influencers.filter((i) => (i.brandIds || []).includes(id)).map((i) => i.id), ...list.map((o) => o.influencerId)])];
  const infs = infIds.map((x) => byId(db, 'influencers', x)).filter((i): i is Influencer => !!i);
  return (
    <div className="page-in">
      <BackButton />
      <section className="band card profile">
        <BrandLogo b={b} size={112} />
        <div className="sp">
          <h1>{b.name}</h1>
          <div className="row"><span className="badge">{b.category}</span>{b.nameEn && <span className="meta" dir="ltr">{b.nameEn}</span>}</div>
          {b.desc && <p className="sub">{b.desc}</p>}
          <div className="row" style={{ marginTop: 6 }}>
            <a className="btn pri" href={b.url} target="_blank" rel="noopener" onClick={() => log('site', { brandId: b.id })}>לאתר הרשמי ↗</a>
            <SocialButtons instagram={b.instagram} hideEmpty />
            <FavButton kind="brands" id={b.id} />
          </div>
        </div>
      </section>

      {infs.length > 0 && (
        <section className="band">
          <h2>משפיעניות</h2>
          <div className="mini">
            {infs.map((i) => (
              <Link key={i.id} className="card minicard" to={`/influencer/${i.id}`}>
                <InfAvatar inf={i} size={48} />
                <span><b>{i.name}</b>{i.niche && <><br /><small className="meta">{i.niche}</small></>}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2>קופונים והטבות</h2>
      <p className="note">הסדר נקבע באקראי לכל משתמש ולכל כניסה, ונשאר קבוע עד הכניסה הבאה. אין מיקום ממומן.</p>
      {list.length ? <div className="grid">{list.map((o) => <CouponCard key={o.id} o={o} />)}</div> : <div className="card empty">אין כרגע הטבות פעילות למותג הזה.</div>}
    </div>
  );
}
