/**
 * כניסה ביומטרית (Face ID / טביעת אצבע) עם WebAuthn.
 * שימו לב: כרגע זה רק "נועל" את לוח הבקרה במכשיר. אימות אמיתי מול שרת
 * דורש Cloud Function שבודקת את החתימה. ראו README > מה עוד חסר.
 */
import { ls } from '../../lib/storage';

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export interface BioRecord {
  id: string;
  uid: string;
}
export const getBio = () => ls.get<BioRecord | null>('linka.bio', null);

export async function bioRegister(uid: string, email: string, name: string) {
  if (!window.PublicKeyCredential || !(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) throw new Error('unsupported');
  const c = (await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'LINKA' },
      user: { id: new TextEncoder().encode(uid), name: email, displayName: name || email },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
    },
  })) as PublicKeyCredential;
  ls.set('linka.bio', { id: b64(c.rawId), uid });
}

export async function bioVerify(rec: BioRecord) {
  await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: unb64(rec.id) }],
      userVerification: 'required',
      timeout: 60000,
    },
  });
}
