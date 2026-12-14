import type { CollectionName, Db, Me, Profile } from '../types';
import { defPrefs } from '../lib/constants';
import { ls } from '../lib/storage';
import { getPath, now, rid, setPath } from '../lib/utils';
import type { DataStore, Doc, Emit } from './DataStore';
import { emptyDb } from './DataStore';
import { seed } from './seed';

/** משתמש במצב מקומי (כולל סיסמה, רק לדמו!) */
export interface LocalUser extends Profile {
  id: string;
  pass: string;
  admin: boolean;
}

const KEY = 'linka.db.v2';
type Row = { id: string } & Record<string, unknown>;

/**
 * מצב מקומי: כל הנתונים נשמרים ב-localStorage של הדפדפן.
 * מתאים לתצוגה ולפיתוח בלי Firebase. לא מאובטח ולא משותף בין מכשירים.
 */
export class LocalStore implements DataStore {
  readonly mode = 'local' as const;
  private db: Db = emptyDb();
  private users: LocalUser[] = [];
  private me: Me | null = null;
  private emit: Emit = () => {};

  async init(emit: Emit) {
    this.emit = emit;
    const saved = ls.get<{ db: Db; users: LocalUser[] } | null>(KEY, null);
    if (saved) {
      this.db = { ...emptyDb(), ...saved.db };
      this.users = saved.users;
    } else {
      const s = seed();
      this.db = s.db;
      this.users = s.users;
      this.save();
    }
    const sid = ls.get<string | null>('linka.session', null);
    const u = sid ? this.users.find((x) => x.id === sid) : undefined;
    if (u) this.setMe(u);
    // סנכרון בין לשוניות
    addEventListener('storage', (e) => {
      if (e.key !== KEY) return;
      const n = ls.get<{ db: Db; users: LocalUser[] } | null>(KEY, null);
      if (!n) return;
      this.db = { ...emptyDb(), ...n.db };
      this.users = n.users;
      if (this.me) {
        const me = this.users.find((x) => x.id === this.me!.uid);
        if (me) this.setMe(me);
      }
      this.changed();
    });
    this.changed();
  }

  /** מחיקת כל נתוני הדוגמה וחזרה להתחלה */
  static reset() {
    ls.set(KEY, null);
    ls.set('linka.session', null);
  }

  private rows(col: CollectionName) {
    return this.db[col] as unknown as Row[];
  }
  private find(col: CollectionName, id: string) {
    return this.rows(col).find((x) => x.id === id);
  }
  private findOrCreate(col: CollectionName, id: string) {
    let x = this.find(col, id);
    if (!x) {
      x = { id };
      this.rows(col).push(x);
    }
    return x;
  }
  private save() {
    if (this.db.events.length > 8000) this.db.events = this.db.events.slice(-8000);
    ls.set(KEY, { db: this.db, users: this.users });
  }
  private changed() {
    this.save();
    // עותק רדוד כדי ש-React יזהה שינוי
    const copy = Object.fromEntries(Object.entries(this.db).map(([k, v]) => [k, [...v]])) as unknown as Db;
    this.emit(copy, this.me ? { ...this.me } : null);
  }
  private setMe(u: LocalUser) {
    const { pass: _pass, id, ...rest } = u;
    void _pass;
    this.me = { uid: id, ...rest };
  }

  newId() {
    return rid();
  }
  async add(col: CollectionName, obj: Doc) {
    const o = { ...obj, id: obj.id || rid() } as Row;
    this.rows(col).push(o);
    this.changed();
    return o.id;
  }
  async set(col: CollectionName, id: string, data: Record<string, unknown>) {
    Object.assign(this.findOrCreate(col, id), data);
    this.changed();
  }
  async update(col: CollectionName, id: string, patch: Record<string, unknown>) {
    const x = this.find(col, id);
    if (!x) return;
    for (const k in patch) setPath(x, k, patch[k]);
    this.changed();
  }
  async incr(col: CollectionName, id: string, field: string, n = 1) {
    const x = this.findOrCreate(col, id);
    setPath(x, field, ((getPath(x, field) as number) || 0) + n);
    this.changed();
  }
  async arr(col: CollectionName, id: string, field: string, value: string, add = true) {
    const x = this.findOrCreate(col, id);
    const a = (getPath(x, field) as string[]) || [];
    setPath(x, field, add ? (a.includes(value) ? a : [...a, value]) : a.filter((y) => y !== value));
    this.changed();
  }

  async signUp(email: string, pass: string, name: string) {
    email = email.trim().toLowerCase();
    if (this.users.some((u) => u.email === email)) throw new Error('כתובת המייל כבר רשומה. אפשר להתחבר.');
    if (pass.length < 6) throw new Error('הסיסמה צריכה להכיל לפחות 6 תווים.');
    const u: LocalUser = { id: rid(), email, pass, name, admin: false, favorites: { brands: [], influencers: [] }, prefs: defPrefs(), seenAt: 0, createdAt: now() };
    this.users.push(u);
    ls.set('linka.session', u.id);
    this.setMe(u);
    this.changed();
  }
  async signIn(email: string, pass: string) {
    const u = this.users.find((x) => x.email === email.trim().toLowerCase() && x.pass === pass);
    if (!u) throw new Error('המייל או הסיסמה שגויים.');
    ls.set('linka.session', u.id);
    this.setMe(u);
    this.changed();
  }
  async signOut() {
    ls.set('linka.session', null);
    this.me = null;
    this.changed();
  }
  async saveProfile(p: Partial<Profile>) {
    if (!this.me) return;
    const u = this.users.find((x) => x.id === this.me!.uid);
    if (!u) return;
    Object.assign(u, p);
    this.setMe(u);
    this.changed();
  }
  syncTargets() {
    /* במצב מקומי כל ההתראות כבר בזיכרון */
  }
}
