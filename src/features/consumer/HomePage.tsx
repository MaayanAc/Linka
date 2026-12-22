import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../data/DataContext';
import { useRequireLogin } from '../../auth/useRequireLogin';
import { Logo } from '../../components/ui/Logo';
import { log, useActions } from '../../domain/useActions';
import { CATS } from '../../lib/constants';
import { sessionOrder } from '../../lib/fairness';
import { matchBrands, matchInfluencers } from '../../lib/search';
import { byId } from '../../domain/selectors';
import { InfAvatar } from '../../components/ui/Avatar';
import { BrandCard } from './BrandCard';
import { InfluencerCard } from './InfluencerCard';

// החיפוש והקטגוריה נשמרים בזיכרון כדי שיחזרו כשחוזרים לדף הבית
const memory = { q: '', cat: 'הכל' };

export function HomePage() {
  const { db, mode } = useData();
  const nav = useNavigate();
  const { recordMissing, notifyMissing } = useActions();
  const requireLogin = useRequireLogin();
  const [q, setQ] = useState(memory.q);
  const [cat, setCat] = useState(memory.cat);
  const [showSugg, setShowSugg] = useState(false);
  const [askedFor, setAskedFor] = useState('');

  const matches = useMemo(() => matchBrands(db.brands, q), [db.brands, q]);
  const list = matches.filter((b) => cat === 'הכל' || b.category === cat);
  const ordered = q ? list : sessionOrder('brands', db.brands.map((b) => b.id)).map((id) => list.find((b) => b.id === id)).filter((b) => !!b);
  // משפיעניות: לפי שם/תחום, ובסינון קטגוריה גם לפי הקטגוריה של המותגים שלהן
  const infMatches = useMemo(() => matchInfluencers(db.influencers, q), [db.influencers, q]);
  const inCat = (i: (typeof db.influencers)[number]) =>
    cat === 'הכל' || i.category === cat || (i.brandIds || []).some((b) => byId(db, 'brands', b)?.category === cat);
  const infList = infMatches.filter(inCat);
  const infOrdered = q ? infList : sessionOrder('influencers', db.influencers.map((i) => i.id)).map((id) => infList.find((i) => i.id === id)).filter((i) => !!i);
  const missing = q.trim() && !matches.length && !infMatches.length ? q.trim() : '';

  // חיפוש בלי תוצאות נרשם אחרי הפסקה קצרה בהקלדה
  useEffect(() => {
    if (!missing) return;
    const t = setTimeout(() => recordMissing(missing), 1400);
    return () => clearTimeout(t);
  }, [missing, recordMissing]);
  useEffect(() => {
    if (q.length < 2) return;
    const t = setTimeout(() => log('search', { q }), 1200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <section className="band hero">
        <div>
          <h1>כל הקופונים במקום אחד</h1>
          <p className="sub">קודי קופון וקישורי רכישה של משפיעניות מכל המותגים. כל משפיענית מקבלת הזדמנות שווה, והסדר מתחלף באקראי בכל כניסה.</p>
          <div className="search" role="search">
            <input type="search" placeholder="חיפוש משפיענית, מותג או קטגוריה" aria-label="חיפוש משפיענית, מותג או קטגוריה" autoComplete="off" value={q}
              onChange={(e) => { setQ((memory.q = e.target.value)); setShowSugg(true); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches[0]) nav(`/brand/${matches[0].id}`);
                else if (e.key === 'Enter' && infMatches[0]) nav(`/influencer/${infMatches[0].id}`);
                if (e.key === 'Escape') setShowSugg(false);
              }} />
            {showSugg && q && list.length + infList.length > 0 && (
              <div className="sugg">
                {infList.slice(0, 4).map((i) => <Link key={i.id} to={`/influencer/${i.id}`}><span className="row"><InfAvatar inf={i} size={28} />{i.name}</span><small>{i.niche || 'משפיענית'}</small></Link>)}
                {list.slice(0, 5).map((b) => <Link key={b.id} to={`/brand/${b.id}`}><span>{b.name}</span><small>{b.nameEn}</small></Link>)}
              </div>
            )}
          </div>
          <div className="chips" role="group" aria-label="קטגוריות">
            {['הכל', ...CATS].map((c) => <button key={c} className={'chip' + (cat === c ? ' on' : '')} aria-pressed={cat === c} onClick={() => setCat((memory.cat = c))}>{c}</button>)}
          </div>
        </div>
        <div className="art" aria-hidden="true"><Logo /></div>
      </section>
      <section>
        {missing ? (
          <div className="card empty">
            <h2>לא מצאנו את "{missing}"</h2>
            <p>המותג עוד לא ב-LINKA. רשמנו את הבקשה ונעדכן כשהוא מצטרף.</p>
            <button className="btn acc" disabled={askedFor === missing} onClick={() => requireLogin('כדי שנוכל לעדכן אותך צריך חשבון חינמי.', () => { notifyMissing(missing); setAskedFor(missing); })}>
              {askedFor === missing ? 'נעדכן אותך ברגע שהמותג מצטרף' : 'עדכנו אותי כשהמותג מצטרף'}
            </button>
          </div>
        ) : (
          <>
            {infOrdered.length > 0 && (
              <>
                <h2>משפיעניות</h2>
                <div className="grid">{infOrdered.map((i) => <InfluencerCard key={i.id} i={i} />)}</div>
              </>
            )}
            <h2>מותגים</h2>
            {ordered.length ? <div className="grid">{ordered.map((b) => <BrandCard key={b.id} b={b} />)}</div> : <div className="card empty">אין מותגים בקטגוריה הזו עדיין.</div>}
          </>
        )}
      </section>
      <p className="note">
        {mode === 'local' ? 'כל הנתונים כאן הם נתוני דוגמה. ' : ''}
        המשפיעניות וקודי הקופון שמסומנים "קופון דמו" הם להדגמה בלבד. חלק מהמותגים אמיתיים, ואין שיתוף פעולה רשמי איתם.
      </p>
    </>
  );
}
