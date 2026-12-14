import { describe, expect, it } from 'vitest';
import { buildOffer, influencerData } from '../domain/offers';
import { matchBrands } from '../lib/search';
import { computeDashboard, pctChange } from '../domain/analytics';
import { offerState } from '../domain/selectors';
import type { Brand, Db } from '../types';

const DAY = 864e5;
const empty = (): Db => ({ brands: [], influencers: [], offers: [], offer_secrets: [], events: [], missing_searches: [], notifications: [], fairness: [] });

describe('buildOffer', () => {
  const end = new Date(Date.now() + 2 * DAY).toISOString();
  it('requires a code for code offers', () => {
    expect(() => buildOffer({ brandId: 'b', type: 'code', discount: '10%', end }, 'active', 'brand', 'u')).toThrow('חסר קוד');
  });
  it('rejects an end date in the past', () => {
    expect(() => buildOffer({ brandId: 'b', code: 'X', discount: '10%', end: '2000-01-01T00:00' }, 'active', 'brand', 'u')).toThrow();
  });
  it('splits public and secret parts', () => {
    const o = buildOffer({ brandId: 'b', code: ' X1 ', discount: '10%', end }, 'pending', 'influencer', 'u');
    expect(o.sec.code).toBe('X1');
    expect(o.pub).not.toHaveProperty('code');
    expect(o.pub.status).toBe('pending');
  });
});

describe('influencerData', () => {
  it('needs at least one social network', () => {
    expect(() => influencerData({ name: 'נועה' })).toThrow();
    expect(influencerData({ name: 'נועה', instagram: 'https://instagram.com/noa.l/' }).instagram).toBe('noa.l');
  });
});

describe('matchBrands', () => {
  const b = (id: string, name: string, nameEn: string): Brand => ({ id, name, nameEn, category: '', url: '', desc: '', ownerUid: null, createdAt: 0 });
  const brands = [b('1', 'נורה בייסיק', 'Nora Basic'), b('2', 'גלואו לאב', 'Glow Lab')];
  it('finds Hebrew and English names', () => {
    expect(matchBrands(brands, 'נורה')[0].id).toBe('1');
    expect(matchBrands(brands, 'glow')[0].id).toBe('2');
  });
  it('tolerates small typos', () => {
    expect(matchBrands(brands, 'nora basci')[0]?.id).toBe('1');
  });
});

describe('offerState', () => {
  it('marks active offers past their end as expired', () => {
    expect(offerState({ status: 'active', end: Date.now() - 1 } as never)).toBe('expired');
  });
});

describe('dashboard', () => {
  it('counts unique visits and builds the funnel', () => {
    const t = Date.now();
    const db = empty();
    const ev = (type: string, sid: string) => ({ id: type + sid, type, sid, uid: null, email: null, data: {}, ts: t - 1000 });
    db.events = [ev('visit', 'a'), ev('visit', 'b'), ev('signup', 'a'), ev('reveal', 'a'), ev('copy', 'a'), ev('click', 'a')];
    const d = computeDashboard(db, 7, t);
    expect(d.kpis.find((k) => k.key === 'visits')!.value).toBe(2);
    expect(d.funnel.map((s) => s.n)).toEqual([2, 1, 1, 1, 1]);
  });
  it('pctChange handles a zero base', () => {
    expect(pctChange(5, 0)).toBeNull();
    expect(pctChange(15, 10)).toBe(50);
  });
});
