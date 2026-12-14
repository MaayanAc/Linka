import { ss } from './storage';
import { rid } from './utils';

/** מזהה אנונימי לכניסה הנוכחית (נמחק כשסוגרים את הלשונית). משמש לספירת כניסות ולמשפך */
export function sessionId() {
  let s = ss.get<string | null>('linka.sid', null);
  if (!s) {
    s = rid();
    ss.set('linka.sid', s);
  }
  return s;
}
