import { useModal } from '../../components/ui/Modal';
import { Logo } from '../../components/ui/Logo';
import { AuthForm } from '../../auth/AuthForm';
import { USER_TYPES } from '../../auth/signupByType';
import { About } from './About';

/** מסך הפתיחה: בוחרים איך מצטרפים (לקוח/ה, משפיען/ית, בעל/ת עסק) וממשיכים להרשמה המתאימה */
export function Welcome() {
  const { open, close } = useModal();
  return (
    <div className="about welcome">
      <div style={{ width: 72, marginBottom: 6 }}><Logo /></div>
      <h2>ברוכים הבאים ל-LINKA</h2>
      <p>כל קודי הקופון של המשפיעניות במקום אחד. איך תרצו להצטרף?</p>
      <div className="types">
        {USER_TYPES.map(([k, l, d, ic]) => (
          <button key={k} type="button" className="typecard" onClick={() => open(<AuthForm signupAs={k} />)}>
            <span aria-hidden="true">{ic}</span><b>{l}</b><small>{d}</small>
          </button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'center', marginTop: 14 }}>
        <button className="btn sm" onClick={() => open(<AuthForm />)}>כבר יש לי חשבון</button>
        <button className="btn sm" onClick={() => open(<About />)}>קצת עלינו</button>
        <button className="btn sm linkish" onClick={close}>להמשיך בלי הרשמה</button>
      </div>
    </div>
  );
}
