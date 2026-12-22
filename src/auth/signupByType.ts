import { latest } from '../data/DataContext';
import { notify, log } from '../domain/useActions';
import { handle, now, validUrl } from '../lib/utils';
import type { UserType } from '../types';

/** סוגי המשתמשים שאפשר לבחור בהרשמה. מנהלת נקבעת רק ב-Firebase Console */
export const USER_TYPES: [UserType, string, string, string][] = [
  ['consumer', 'לקוח/ה', 'מחפשים קודי קופון והטבות', '🛍️'],
  ['influencer', 'משפיען/ית', 'מפרסמים את קודי הקופון שלי', '✨'],
  ['business', 'בעל/ת עסק', 'מפרסמים הטבות של העסק שלי', '🏷️'],
];

const waitForMe = () =>
  new Promise<void>((r) => {
    const t0 = Date.now();
    const i = setInterval(() => {
      if (latest.current?.me || Date.now() - t0 > 5000) {
        clearInterval(i);
        r();
      }
    }, 50);
  });

/** בדיקת השדות הנוספים לפני יצירת החשבון, כדי לא ליצור חשבון חלקי */
export function checkTypeFields(type: UserType, d: Record<string, string>) {
  if (type === 'influencer' && !handle(d.instagram)) throw new Error('משפיען/ית: חובה להזין קישור לאינסטגרם.');
  if (type === 'business') {
    if (!d.bizName?.trim()) throw new Error('חסר שם העסק.');
    if (!handle(d.bizInstagram)) throw new Error('בעל/ת עסק: חובה להזין קישור לאינסטגרם של העסק.');
    if (d.website?.trim() && !validUrl(d.website)) throw new Error('כתובת האתר צריכה להתחיל ב-https://');
  }
}

/** אחרי יצירת החשבון: שומר את סוג המשתמש ויוצר פרופיל משפיענית או מותג לפי הצורך */
export async function finishSignup(type: UserType, d: Record<string, string>) {
  await waitForMe();
  const cur = latest.current;
  if (!cur?.me) return;
  const { store, me } = cur;
  await store.saveProfile({ userType: type });
  if (type === 'influencer') {
    const id = store.newId('influencers');
    await store.add('influencers', {
      id, name: d.name.trim(), instagram: handle(d.instagram), tiktok: handle(d.tiktok), bio: '', brandIds: [], ownerUid: me.uid, createdAt: now(),
    });
    notify('admin', 'משפיען/ית חדש/ה נרשם/ה', d.name.trim());
    log('influencer_register', { influencerId: id });
  }
  if (type === 'business') {
    const ig = handle(d.bizInstagram);
    const id = store.newId('brands');
    // לאתר הרשמי: האתר של העסק, ואם אין, עמוד האינסטגרם שלו
    const url = d.website?.trim() || `https://instagram.com/${ig}`;
    await store.add('brands', {
      id, name: d.bizName.trim(), nameEn: '', category: d.category || 'לייף סטייל', url, instagram: ig, desc: '', ownerUid: me.uid, createdAt: now(),
    });
    notify('admin', 'עסק חדש נרשם', d.bizName.trim());
    log('brand_create', { brandId: id });
  }
}
