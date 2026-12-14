import type { CollectionName, Db, Me, Profile } from '../types';

export type Emit = (db: Db, me: Me | null) => void;
export type Doc = { id?: string } & Record<string, unknown>;

/**
 * הממשק שכל "מחסן נתונים" מממש.
 * יש שני מימושים: LocalStore (נתוני דוגמה בדפדפן) ו-FirebaseStore (Firestore + Auth).
 * שאר האפליקציה מדברת רק עם הממשק הזה, ולא יודעת איזה מימוש רץ.
 */
export interface DataStore {
  readonly mode: 'local' | 'firebase';
  init(emit: Emit): Promise<void>;
  newId(col: CollectionName): string;
  add(col: CollectionName, obj: Doc): Promise<string>;
  /** כתיבה עם מיזוג (merge) */
  set(col: CollectionName, id: string, data: Record<string, unknown>): Promise<void>;
  /** עדכון שדות. מפתחות יכולים להיות נתיבים עם נקודה, למשל 'stats.reveals' */
  update(col: CollectionName, id: string, patch: Record<string, unknown>): Promise<void>;
  incr(col: CollectionName, id: string, field: string, n?: number): Promise<void>;
  arr(col: CollectionName, id: string, field: string, value: string, add?: boolean): Promise<void>;
  signUp(email: string, pass: string, name: string): Promise<void>;
  signIn(email: string, pass: string): Promise<void>;
  signOut(): Promise<void>;
  saveProfile(p: Partial<Profile>): Promise<void>;
  /** לאילו יעדי התראות להאזין (all, user:uid, brand:id...) */
  syncTargets(targets: string[]): void;
}

export const emptyDb = (): Db => ({
  brands: [], influencers: [], offers: [], offer_secrets: [], events: [], missing_searches: [], notifications: [], fairness: [],
});
