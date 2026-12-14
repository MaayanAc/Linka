import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile,
  type Auth, type User,
} from 'firebase/auth';
import {
  arrayRemove, arrayUnion, collection, doc, getFirestore, increment, limit, onSnapshot, orderBy, query, setDoc, updateDoc, where,
  type Firestore, type Query, type Unsubscribe,
} from 'firebase/firestore';
import type { CollectionName, Db, Me, Profile } from '../types';
import { defPrefs } from '../lib/constants';
import { firebaseConfig } from '../lib/firebase';
import { nest, now } from '../lib/utils';
import type { DataStore, Doc, Emit } from './DataStore';
import { emptyDb } from './DataStore';

const AUTH_ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'המייל או הסיסמה שגויים.',
  'auth/wrong-password': 'המייל או הסיסמה שגויים.',
  'auth/user-not-found': 'המייל או הסיסמה שגויים.',
  'auth/email-already-in-use': 'כתובת המייל כבר רשומה. אפשר להתחבר.',
  'auth/weak-password': 'הסיסמה צריכה להכיל לפחות 6 תווים.',
  'auth/invalid-email': 'כתובת המייל לא תקינה.',
  'auth/too-many-requests': 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.',
};
const authErr = (e: unknown) => {
  const code = (e as { code?: string }).code || '';
  return new Error(AUTH_ERRORS[code] || (e as Error).message);
};

/**
 * מצב Firebase: נתונים חיים ב-Firestore והתחברות עם Firebase Authentication.
 * ההרשאות האמיתיות נאכפות בשרת לפי firestore.rules.
 */
export class FirebaseStore implements DataStore {
  readonly mode = 'firebase' as const;
  private db!: Firestore;
  private auth!: Auth;
  private data: Db = emptyDb();
  private me: Me | null = null;
  private emit: Emit = () => {};
  private userUnsubs: Unsubscribe[] = [];
  private notifUnsub: Unsubscribe | null = null;
  private targetsKey = '';
  private queued = false;

  async init(emit: Emit) {
    this.emit = emit;
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    this.db = getFirestore(app);
    this.auth = getAuth(app);
    // אוספים ציבוריים: כולם יכולים לקרוא
    (['brands', 'influencers', 'offers'] as const).forEach((c) => this.listen(c, collection(this.db, c)));
    await new Promise<void>((res) => {
      let first = true;
      onAuthStateChanged(this.auth, (u) => {
        this.onUser(u);
        if (first) {
          first = false;
          res();
        }
      });
    });
  }

  /** מאחד כמה עדכונים רצופים לרינדור אחד */
  private changed() {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      this.emit({ ...this.data }, this.me ? { ...this.me } : null);
    });
  }

  private listen(c: CollectionName, q: Query, perUser = false) {
    const un = onSnapshot(
      q,
      (s) => {
        (this.data as unknown as Record<string, unknown[]>)[c] = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        this.changed();
      },
      (e) => console.warn(c, e.message),
    );
    if (perUser) this.userUnsubs.push(un);
    return un;
  }

  private onUser(u: User | null) {
    this.userUnsubs.forEach((f) => f());
    this.userUnsubs = [];
    this.notifUnsub?.();
    this.notifUnsub = null;
    this.targetsKey = '';
    this.data = { ...this.data, offer_secrets: [], events: [], notifications: [], missing_searches: [], fairness: [] };
    if (!u) {
      this.me = null;
      this.changed();
      return;
    }
    this.me = { uid: u.uid, email: u.email || '', name: u.displayName || '', admin: false, favorites: { brands: [], influencers: [] }, prefs: defPrefs(), seenAt: 0 };
    this.userUnsubs.push(
      onSnapshot(doc(this.db, `users/${u.uid}/profile/main`), (d) => {
        if (d.exists() && this.me) Object.assign(this.me, d.data(), { uid: u.uid, email: u.email });
        this.changed();
      }),
    );
    // תפקיד מנהלת: roles/{uid}.admin == true (נקבע ידנית ב-Console)
    this.userUnsubs.push(
      onSnapshot(
        doc(this.db, 'roles/' + u.uid),
        (d) => {
          if (!this.me) return;
          const was = this.me.admin;
          this.me.admin = !!(d.exists() && d.data().admin);
          if (this.me.admin && !was) {
            // אירועים של 60 הימים האחרונים, לדאשבורד (תקופה + תקופה קודמת להשוואה).
            // כשהאתר יגדל כדאי לעבור לסיכומים יומיים עם Cloud Function. ראו README.
            this.listen('events', query(collection(this.db, 'events'), where('ts', '>=', Date.now() - 60 * 864e5), orderBy('ts', 'desc'), limit(20000)), true);
            this.listen('missing_searches', collection(this.db, 'missing_searches'), true);
            this.listen('fairness', collection(this.db, 'fairness'), true);
          }
          this.changed();
        },
        () => {},
      ),
    );
    this.listen('offer_secrets', collection(this.db, 'offer_secrets'), true);
    this.changed();
  }

  syncTargets(targets: string[]) {
    if (!this.me) return;
    const t = targets.slice(0, 30);
    const k = t.join('|');
    if (k === this.targetsKey) return;
    this.targetsKey = k;
    this.notifUnsub?.();
    this.notifUnsub = onSnapshot(
      query(collection(this.db, 'notifications'), where('to', 'in', t)),
      (s) => {
        this.data.notifications = s.docs.map((d) => ({ id: d.id, ...d.data() })) as Db['notifications'];
        this.changed();
      },
      (e) => console.warn('notifications', e.message),
    );
  }

  newId(col: CollectionName) {
    return doc(collection(this.db, col)).id;
  }
  async add(col: CollectionName, obj: Doc) {
    const { id, ...d } = obj;
    const ref = id ? doc(this.db, col, id) : doc(collection(this.db, col));
    await setDoc(ref, d);
    return ref.id;
  }
  set(col: CollectionName, id: string, data: Record<string, unknown>) {
    return setDoc(doc(this.db, col, id), data, { merge: true });
  }
  update(col: CollectionName, id: string, patch: Record<string, unknown>) {
    return updateDoc(doc(this.db, col, id), patch);
  }
  incr(col: CollectionName, id: string, field: string, n = 1) {
    return setDoc(doc(this.db, col, id), nest(field, increment(n)), { merge: true }).catch((e) => console.warn(e.message));
  }
  arr(col: CollectionName, id: string, field: string, value: string, add = true) {
    return setDoc(doc(this.db, col, id), nest(field, add ? arrayUnion(value) : arrayRemove(value)), { merge: true });
  }

  async signUp(email: string, pass: string, name: string) {
    try {
      const r = await createUserWithEmailAndPassword(this.auth, email.trim(), pass);
      await updateProfile(r.user, { displayName: name });
      const p: Profile = { name, email: email.trim(), favorites: { brands: [], influencers: [] }, prefs: defPrefs(), seenAt: 0, createdAt: now() };
      await setDoc(doc(this.db, `users/${r.user.uid}/profile/main`), p);
      if (this.me) Object.assign(this.me, p);
      this.changed();
    } catch (e) {
      throw authErr(e);
    }
  }
  async signIn(email: string, pass: string) {
    try {
      await signInWithEmailAndPassword(this.auth, email.trim(), pass);
    } catch (e) {
      throw authErr(e);
    }
  }
  signOut() {
    return signOut(this.auth);
  }
  async saveProfile(p: Partial<Profile>) {
    if (!this.me) return;
    Object.assign(this.me, p);
    this.changed();
    await setDoc(doc(this.db, `users/${this.me.uid}/profile/main`), p, { merge: true });
  }
}
