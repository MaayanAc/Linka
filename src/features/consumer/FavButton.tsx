import { useData } from '../../data/DataContext';
import { useRequireLogin } from '../../auth/useRequireLogin';
import { useActions } from '../../domain/useActions';

/** כפתור לב: הוספה/הסרה מהמועדפים (דורש התחברות) */
export function FavButton({ kind, id, compact }: { kind: 'brands' | 'influencers'; id: string; compact?: boolean }) {
  const { me } = useData();
  const { toggleFav } = useActions();
  const requireLogin = useRequireLogin();
  const on = !!me?.favorites?.[kind]?.includes(id);
  const click = () => requireLogin('המועדפים נשמרים בחשבון החינמי שלך.', () => toggleFav(kind, id));
  if (compact)
    return <button className="fav" onClick={click} aria-pressed={on} aria-label={on ? 'הסרה מהמועדפים' : 'הוספה למועדפים'}>{on ? '♥' : '♡'}</button>;
  return <button className="btn" onClick={click} aria-pressed={on}>{on ? '♥ במועדפים' : '♡ הוספה למועדפים'}</button>;
}
