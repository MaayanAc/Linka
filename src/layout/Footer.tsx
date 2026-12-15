import { Link } from 'react-router-dom';
import { useData } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { LocalStore } from '../data/LocalStore';
import { ss } from '../lib/storage';
import { ADMIN_LOGIN_REQUIRED } from '../lib/constants';
import { About } from '../features/consumer/About';

export function Footer() {
  const { mode, fallback } = useData();
  const { open } = useModal();
  const reset = () => {
    LocalStore.reset();
    ss.clear();
    location.hash = '';
    location.reload();
  };
  return (
    <footer>
      <div>
        <b>LINKA – CONNECT • SHOP • SHARE</b><br />
        ב-LINKA אין קידום ממומן ואין דירוג משפיעניות. הרכישה מתבצעת באתרי המותגים בלבד.
      </div>
      <div>
        <span className="mode">{mode === 'local' ? (fallback ? 'החיבור ל-Firebase נכשל: מצב מקומי' : 'מצב מקומי: נתוני דוגמה בדפדפן הזה בלבד') : 'מחובר ל-Firebase'}</span><br />
        <Link to="/admin">{ADMIN_LOGIN_REQUIRED ? 'כניסת מנהלות' : 'לוח בקרה'}</Link> · <a href="#" onClick={(e) => { e.preventDefault(); open(<About />); }}>אודות</a>
        {mode === 'local' && <> · <a href="#" onClick={(e) => { e.preventDefault(); reset(); }}>איפוס נתוני הדוגמה</a></>}
      </div>
    </footer>
  );
}
