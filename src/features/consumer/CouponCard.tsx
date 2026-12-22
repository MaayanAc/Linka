import { Link } from 'react-router-dom';
import type { Offer } from '../../types';
import { useData } from '../../data/DataContext';
import { byId, fullOffer, offerState } from '../../domain/selectors';
import { log, useActions } from '../../domain/useActions';
import { DEMO_TAG, STATUS } from '../../lib/constants';
import { InfAvatar } from '../../components/ui/Avatar';
import { Timer } from '../../components/ui/Timer';
import { useReveal } from './RevealOffer';

/**
 * כרטיס קופון לעמודי הפרופיל: משפיענית, מותג, קטגוריה, סטטוס, הנחה,
 * "העתקת קוד" ו"מעבר לאתר המותג".
 * הקוד וגובה ההנחה נחשפים רק למשתמשים מחוברים (כמו בשאר האתר). לא מחובר? "העתקת קוד" פותחת התחברות.
 */
export function CouponCard({ o }: { o: Offer }) {
  const { db, store } = useData();
  const { copy } = useActions();
  const reveal = useReveal();
  const f = fullOffer(db, o);
  const b = byId(db, 'brands', o.brandId), inf = byId(db, 'influencers', o.influencerId);
  const site = f.link || b?.url || '#';

  function copyCode() {
    if (f.code) copy(f.code, o.id);
    else reveal(o.id); // התחברות ואחר כך חלון ההטבה עם הקוד
  }

  return (
    <article className="card offer coupon">
      <div className="row">
        {o.isDemo ? <span className="badge demo">{DEMO_TAG}</span> : <span className={'badge b-' + offerState(o)}>{STATUS[offerState(o)]}</span>}
        {b && <span className="badge">{b.category}</span>}
      </div>
      <div className="who">
        <InfAvatar inf={inf} name={b?.name} size={44} />
        <div>
          <b>{inf ? <Link to={`/influencer/${inf.id}`}>{inf.name}</Link> : 'הטבת המותג'}</b>
          {b && <div className="meta">מותג: <Link to={`/brand/${b.id}`}>{b.name}</Link></div>}
        </div>
      </div>
      {f.discount ? <div className="disc">{f.discount} <small>הנחה</small></div> : f.code === undefined ? <div className="sealed">ההנחה והקוד נחשפים אחרי התחברות</div> : <div className="meta">קישור רכישה אישי</div>}
      {f.code && <div className="ccode" dir="ltr">{f.code}</div>}
      <div className="tline"><span>תוקף</span><Timer end={o.end} /></div>
      <div className="stack2">
        {(f.code || f.code === undefined) && <button className="btn pri wide" onClick={copyCode}>העתקת קוד</button>}
        <a className="btn wide" href={site} target="_blank" rel="noopener" onClick={() => { store.incr('offers', o.id, 'stats.clicks'); log('click', { offerId: o.id }); }}>מעבר לאתר המותג ↗</a>
        <button className="btn sm linkish" onClick={() => reveal(o.id)}>פרטים ותנאים</button>
      </div>
    </article>
  );
}
