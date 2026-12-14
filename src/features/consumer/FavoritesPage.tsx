import { Link } from 'react-router-dom';
import { useData } from '../../data/DataContext';
import { RequireRole } from '../../auth/RequireRole';
import { byId } from '../../domain/selectors';
import { initials } from '../../lib/utils';
import { BrandCard } from './BrandCard';

function Favorites() {
  const { db, me } = useData();
  const bs = (me!.favorites?.brands || []).map((id) => byId(db, 'brands', id)).filter((b) => !!b);
  const is = (me!.favorites?.influencers || []).map((id) => byId(db, 'influencers', id)).filter((i) => !!i);
  return (
    <section className="band">
      <h1>המועדפים שלי</h1>
      <h2>מותגים</h2>
      {bs.length ? <div className="grid">{bs.map((b) => <BrandCard key={b.id} b={b} />)}</div> : <p className="meta">עוד אין מותגים במועדפים. לוחצים על ♡ בכרטיס מותג.</p>}
      <h2 style={{ marginTop: 28 }}>משפיעניות</h2>
      {is.length ? (
        <div className="grid">{is.map((i) => <Link key={i.id} className="card who" to={`/influencers/${i.id}`} style={{ textDecoration: 'none' }}><span className="av">{initials(i.name)}</span><b>{i.name}</b></Link>)}</div>
      ) : <p className="meta">עוד אין משפיעניות במועדפים.</p>}
    </section>
  );
}

export function FavoritesPage() {
  return <RequireRole loginMsg="המועדפים שמורים בחשבון האישי"><Favorites /></RequireRole>;
}
