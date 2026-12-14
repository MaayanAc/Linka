/** בניית הטבה חדשה ובדיקות תקינות. פונקציות טהורות, קלות לבדיקה */
import type { Influencer, Offer, OfferSecret, OfferType } from '../types';
import { handle, now, validUrl } from '../lib/utils';

export interface OfferInput {
  brandId: string;
  influencerId?: string | null;
  type?: OfferType;
  code?: string;
  discount?: string;
  link?: string;
  terms?: string;
  start?: string;
  end?: string;
}

export function buildOffer(d: OfferInput, status: Offer['status'], createdBy: Offer['createdBy'], uid: string, t = now()) {
  const type = d.type || 'code';
  const start = d.start ? new Date(d.start).getTime() : t;
  const end = d.end ? new Date(d.end).getTime() : NaN;
  if (!end || isNaN(end)) throw new Error('חובה להגדיר תאריך ושעת סיום.');
  if (end <= t) throw new Error('מועד הסיום חייב להיות בעתיד.');
  if (end <= start) throw new Error('מועד הסיום חייב להיות אחרי מועד ההתחלה.');
  const code = (d.code || '').trim(), link = (d.link || '').trim(), discount = (d.discount || '').trim();
  if (type === 'code' && !code) throw new Error('חסר קוד קופון.');
  if (type !== 'code' && !validUrl(link)) throw new Error('חסר קישור רכישה תקין (מתחיל ב-https://).');
  if (type !== 'link' && !discount) throw new Error('חסר גובה ההנחה.');
  const pub: Omit<Offer, 'id'> = {
    brandId: d.brandId, influencerId: d.influencerId || null, type, status, start, end, createdBy,
    stats: { reveals: 0, copies: 0, clicks: 0 }, createdAt: t, createdByUid: uid,
  };
  const sec: Omit<OfferSecret, 'id'> = { code, discount, link, terms: (d.terms || '').trim() };
  return { pub, sec };
}

export interface InfluencerInput {
  name?: string;
  instagram?: string;
  tiktok?: string;
  bio?: string;
}

export function influencerData(d: InfluencerInput): Pick<Influencer, 'name' | 'instagram' | 'tiktok' | 'bio' | 'createdAt'> {
  const instagram = handle(d.instagram), tiktok = handle(d.tiktok);
  if (!d.name?.trim()) throw new Error('חסר שם.');
  if (!instagram && !tiktok) throw new Error('חובה להזין לפחות רשת חברתית אחת: אינסטגרם או טיקטוק.');
  return { name: d.name.trim(), instagram, tiktok, bio: (d.bio || '').trim(), createdAt: now() };
}
