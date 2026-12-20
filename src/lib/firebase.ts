/**
 * הגדרות Firebase של LINKA (פרויקט linka-489ff).
 * הערכים האלה אינם סודיים: הם נשלחים לכל דפדפן שנכנס לאתר.
 * מה ששומר על הנתונים הוא חוקי האבטחה בקובץ firestore.rules.
 *
 * אפשר לדרוס כל ערך עם משתנה סביבה (קובץ .env.local, ראו .env.example).
 * כדי לעבוד במחשב במצב מקומי עם נתוני דוגמה, כותבים ב-.env.local: VITE_LOCAL_MODE=1
 */
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string | undefined) || 'AIzaSyBYnw-rjTOnKktDp1M4GHh1b-T_G6lXjpo',
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) || 'linka-489ff.firebaseapp.com',
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string | undefined) || 'linka-489ff',
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) || 'linka-489ff.firebasestorage.app',
  messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) || '668185188281',
  appId: (env.VITE_FIREBASE_APP_ID as string | undefined) || '1:668185188281:web:d2d2244ab95ef65dbfc868',
};

export const hasFirebase = !env.VITE_LOCAL_MODE && Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
