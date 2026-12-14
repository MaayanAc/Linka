import type { ReactNode } from 'react';
import type { Role } from '../types';
import { useRoles } from './roles';
import { NeedLogin } from '../components/NeedLogin';

/**
 * שומר על דף: מציג את התוכן רק למי שמחובר (ולמי שיש לו את התפקיד, אם צוין).
 * fallback מוצג למחוברים בלי התפקיד, למשל "עוד אין לך מותג, פתחי אחד".
 * שימו לב: זו הגנה בממשק בלבד. ההגנה האמיתית על הנתונים היא firestore.rules.
 */
export function RequireRole({ role, loginMsg, fallback, children }: { role?: Role; loginMsg: string; fallback?: ReactNode; children: ReactNode }) {
  const { me, has } = useRoles();
  if (!me) return <div className="band"><NeedLogin msg={loginMsg} /></div>;
  if (role && !has(role)) return <>{fallback ?? <div className="band card empty">אין לך הרשאה לעמוד הזה.</div>}</>;
  return <>{children}</>;
}
