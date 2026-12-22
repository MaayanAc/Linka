/** טיפוסי הנתונים של LINKA. כל ממשק כאן מתאים לאוסף (collection) ב-Firestore. */

export type Category = 'אופנה' | 'ביוטי וטיפוח' | 'כושר וספורט' | 'לייף סטייל' | 'עיצוב הבית' | 'מוצרי מטבח' | 'מצעים ומגבות';

/** סוג המשתמש שנבחר בהרשמה. מנהלת נקבעת רק ב-Firebase Console */
export type UserType = 'consumer' | 'influencer' | 'business';

/** ארבעת התפקידים באפליקציה */
export type Role = 'consumer' | 'influencer' | 'brand' | 'admin';

export interface Brand {
  id: string;
  name: string;
  nameEn: string;
  category: Category | string;
  url: string;
  desc: string;
  /** כתובת לוגו (קובץ בתיקיית public/assets). בלי לוגו מוצג שם המותג כטקסט */
  logo?: string;
  /** שם המשתמש של המותג באינסטגרם (רק קישור מאומת) */
  instagram?: string;
  /** ה-uid של בעלי המותג. null = מותג שהמנהלת יצרה */
  ownerUid: string | null;
  createdAt: number;
}

export interface Influencer {
  id: string;
  name: string;
  instagram: string;
  tiktok: string;
  bio: string;
  /** תחום ההתמחות כפי שמוצג בפרופיל, למשל "אופנה וסטייל" */
  niche?: string;
  /** קטגוריה לסינון בדף הבית */
  category?: Category | string;
  /** תמונת פרופיל (קובץ בתיקיית public/assets) */
  photo?: string;
  brandIds: string[];
  /** ה-uid של המשפיענית. null = פרופיל שמותג או מנהלת יצרו */
  ownerUid: string | null;
  createdByBrand?: string;
  createdAt: number;
}

export type OfferType = 'code' | 'autolink' | 'link';
export type OfferStatus = 'pending' | 'active' | 'rejected' | 'paused' | 'expired';

export interface OfferStats {
  reveals: number;
  copies: number;
  clicks: number;
}

/** החלק הציבורי של הטבה (בלי קוד ובלי הנחה) */
export interface Offer {
  id: string;
  brandId: string;
  influencerId: string | null;
  type: OfferType;
  status: Exclude<OfferStatus, 'expired'>;
  start: number;
  end: number;
  createdBy: 'brand' | 'influencer' | 'admin';
  createdByUid?: string;
  stats: OfferStats;
  /** קופון לדוגמה בלבד: מוצג עם התגית "קופון דמו – לא למימוש" */
  isDemo?: boolean;
  createdAt: number;
  decidedAt?: number;
  decidedBy?: string;
}

/** החלק הסודי של הטבה: נחשף רק למשתמשים מחוברים */
export interface OfferSecret {
  id: string;
  code: string;
  discount: string;
  link: string;
  terms: string;
}

export type FullOffer = Offer & Partial<Omit<OfferSecret, 'id'>>;

export interface AppEvent {
  id: string;
  type: string;
  uid: string | null;
  email: string | null;
  /** מזהה כניסה אנונימי */
  sid?: string;
  data: Record<string, unknown>;
  ts: number;
}

export interface MissingSearch {
  id: string;
  term: string;
  count?: number;
  notifyUids?: string[];
  ts: number;
  resolvedBrandId?: string;
}

export type Topic = 'new_brands' | 'new_influencers' | 'new_offers' | 'expiring' | 'fav_updates' | 'extensions';

export interface AppNotification {
  id: string;
  /** יעד: all | user:{uid} | brand:{id} | inf:{id} | admin */
  to: string;
  title: string;
  body: string;
  ts: number;
  topic?: Topic;
  brandId?: string;
  offerId?: string | null;
}

export interface Fairness {
  id: string;
  impressions?: number;
  firsts?: number;
}

export type Prefs = Record<Topic, boolean>;

export interface Favorites {
  brands: string[];
  influencers: string[];
}

/** פרופיל משתמש: users/{uid}/profile/main */
export interface Profile {
  name: string;
  email: string;
  favorites: Favorites;
  prefs: Prefs;
  seenAt: number;
  createdAt?: number;
  rememberEmail?: boolean;
  userType?: UserType;
}

/** המשתמש המחובר */
export interface Me extends Profile {
  uid: string;
  admin: boolean;
}

export interface Collections {
  brands: Brand[];
  influencers: Influencer[];
  offers: Offer[];
  offer_secrets: OfferSecret[];
  events: AppEvent[];
  missing_searches: MissingSearch[];
  notifications: AppNotification[];
  fairness: Fairness[];
}

export type CollectionName = keyof Collections;
export type Db = Collections;
