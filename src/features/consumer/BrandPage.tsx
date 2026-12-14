import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useData, useNow } from '../../data/DataContext';
import { brandOffers, byId } from '../../domain/selectors';
import { log, useActions } from '../../domain/useActions';
import { initials } from '../../lib/utils';
import { FavButton } from './FavButton';
import { OfferCard } from './OfferCard';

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
  return (
    <>
      <section className="band">
        <div className="bhead">
          <div className="blogo" style={{ width: 76, height: 76, fontSize: 26 }}>{initials(b.nameEn || b.name)}</div>
          <div className="sp"><h1 style={{ margin: 0 }}>{b.name}</h1><div className="meta">{b.nameEn} · {b.category}</div></div>
        </div>
        <div className="row" style={{ marginTop: 16 }}>
          <a className="btn pri" href={b.url} target="_blank" rel="noopener" onClick={() => log('site', { brandId: b.id })}>מעבר לאתר הרשמי ↗</a>
          <FavButton kind="brands" id={b.id} />
        </div>
        {b.desc && <p className="sub" style={{ marginTop: 14 }}>{b.desc}</p>}
      </section>
      <p className="note">הסדר נקבע באקראי לכל משתמש ולכל כניסה, ונשאר קבוע עד הכניסה הבאה. אין מיקום ממומן.</p>
      {list.length ? <div className="grid">{list.map((o) => <OfferCard key={o.id} o={o} />)}</div> : <div className="card empty">אין כרגע הטבות פעילות למותג הזה.</div>}
    </>
  );
}
