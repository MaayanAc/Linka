import type { Category, OfferStatus, OfferType, Prefs, Topic } from '../types';

export const CATS: Category[] = ['אופנה', 'ביוטי וטיפוח', 'כושר וספורט', 'לייף סטייל', 'עיצוב הבית', 'מוצרי מטבח', 'מצעים ומגבות'];

export const DEMO_TAG = 'קופון דמו – לא למימוש';

export const TYPES: Record<OfferType, string> = {
  code: 'קוד קופון להזנה באתר המותג',
  autolink: 'קישור רכישה עם הנחה אוטומטית',
  link: 'קישור רכישה אישי (ללא הנחה)',
};

export const TOPICS: Record<Topic, string> = {
  new_brands: 'מותגים חדשים',
  new_influencers: 'משפיעניות חדשות',
  new_offers: 'קופונים חדשים',
  expiring: 'קופונים שעומדים לפוג',
  fav_updates: 'עדכוני מועדפים',
  extensions: 'הארכת תוקף הטבות',
};

export const STATUS: Record<OfferStatus, string> = {
  pending: 'ממתין לאישור',
  active: 'פעיל',
  rejected: 'נדחה',
  paused: 'מושהה',
  expired: 'פג תוקף',
};

export const EVENT_NAMES: Record<string, string> = {
  visit: 'כניסה לאתר',
  login: 'התחברות', signup: 'הרשמה', admin_login: 'כניסת מנהלת', missing_search: 'חיפוש ללא תוצאות',
  view_brand: 'צפייה בעמוד מותג', reveal: 'חשיפת הטבה', copy: 'העתקת קוד', click: 'מעבר לאתר',
  report: 'דיווח על קוד', approve: 'אישור קוד', reject: 'דחיית קוד', offer_create: 'יצירת הטבה',
  brand_create: 'יצירת מותג', influencer_create: 'הוספת משפיענית', influencer_register: 'הרשמת משפיענית',
  extend: 'הארכת תוקף', pause: 'השהיית הטבה', resume: 'חידוש הטבה', brand_url: 'עדכון לינק',
  site: 'מעבר לאתר המותג', search_notify: 'בקשת עדכון על מותג', search: 'חיפוש', export: 'ייצוא דוח',
};

export const defPrefs = (): Prefs => ({
  new_brands: true, new_influencers: true, new_offers: true, expiring: true, fav_updates: true, extensions: true,
});

/**
 * גישה ללוח הבקרה של המנהלת.
 * false = לוח הבקרה פתוח בכתובת #/admin בלי שם משתמש וסיסמה (שלב פיתוח, לפני שיש משתמשים).
 * true  = נדרשת כניסת מנהלת (חשבון עם roles/{uid}.admin == true).
 * חשוב: להחזיר ל-true לפני שהאתר עולה לאוויר עם נתונים אמיתיים.
 */
export const ADMIN_LOGIN_REQUIRED = true;

export const DAY = 864e5;
export const HOUR = 36e5;
