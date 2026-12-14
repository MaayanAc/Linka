import { useModal } from '../../components/ui/Modal';
import { Logo } from '../../components/ui/Logo';

export function About() {
  const { close } = useModal();
  return (
    <div className="about">
      <div style={{ width: 84, marginBottom: 10 }}><Logo /></div>
      <h2>ברוכים הבאים ל-LINKA</h2>
      <p>LINKA נולדה מתוך הרצון להפוך את עולם ההטבות וקודי הקופון לנגיש, פשוט ושוויוני יותר.</p>
      <p>אנחנו מאמינים שלכל משפיענית מגיעה הזדמנות שווה להיחשף לקהלים חדשים, ללא קשר למספר העוקבים שלה, לוותק שלה או לגודל הקהילה שלה.</p>
      <p>ב-LINKA אין קידום ממומן, אין דירוג משפיעניות ואין אפשרות לרכוש מיקום מועדף.</p>
      <p>סדר הופעת המשפיעניות וקודי הקופון משתנה באופן אקראי, כדי להעניק לכולן הזדמנות שווה לחשיפה.</p>
      <p>הבחירה תמיד בידיים שלכם.</p>
      <p><b>כל ההטבות. כל המשפיעניות. מקום אחד.</b></p>
      <button className="btn pri wide" onClick={close}>בואו נתחיל</button>
    </div>
  );
}
