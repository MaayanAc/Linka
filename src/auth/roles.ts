import type { Role } from '../types';
import { useData } from '../data/DataContext';
import { isAdmin, myBrands, myInfluencer } from '../domain/selectors';

/**
 * התפקידים של המשתמש המחובר.
 * - consumer: כל משתמש רשום (חושף קודים, מועדפים, התראות)
 * - influencer: יש לו פרופיל משפיענית (influencers.ownerUid == uid)
 * - brand: הוא הבעלים של מותג אחד לפחות (brands.ownerUid == uid)
 * - admin: roles/{uid}.admin == true, נקבע ידנית ב-Firebase Console בלבד
 * משתמש אחד יכול להחזיק כמה תפקידים.
 */
export function useRoles() {
  const { db, me } = useData();
  const roles: Role[] = [];
  if (me) roles.push('consumer');
  const influencer = myInfluencer(db, me);
  const brands = myBrands(db, me);
  if (influencer) roles.push('influencer');
  if (brands.length) roles.push('brand');
  if (isAdmin(me)) roles.push('admin');
  return { me, roles, has: (r: Role) => roles.includes(r), influencer, brands };
}
