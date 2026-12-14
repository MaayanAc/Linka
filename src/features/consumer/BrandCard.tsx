import { Link } from 'react-router-dom';
import type { Brand } from '../../types';
import { useData } from '../../data/DataContext';
import { activeOffers } from '../../domain/selectors';
import { initials } from '../../lib/utils';
import { FavButton } from './FavButton';
import { log } from '../../domain/useActions';

export function BrandCard({ b }: { b: Brand }) {
  const { db } = useData();
  const n = activeOffers(db).filter((o) => o.brandId === b.id).length;
  return (
    <article className="card bcard">
      <div className="bhead">
        <div className="blogo" aria-hidden="true">{initials(b.nameEn || b.name)}</div>
        <div className="sp">
          <h3><Link to={`/brands/${b.id}`}>{b.name}</Link></h3>
          <div className="meta">{b.nameEn} · {b.category}</div>
        </div>
        <FavButton kind="brands" id={b.id} compact />
      </div>
      <div className="meta">{n ? `${n} הטבות פעילות` : 'אין כרגע הטבות פעילות'}</div>
      <div className="row">
        <Link className="btn pri sm sp" to={`/brands/${b.id}`}>להטבות</Link>
        <a className="btn sm" href={b.url} target="_blank" rel="noopener" onClick={() => log('site', { brandId: b.id })}>לאתר הרשמי ↗</a>
      </div>
    </article>
  );
}
