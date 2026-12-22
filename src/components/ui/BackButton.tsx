import { useNavigate } from 'react-router-dom';

/** חזרה למסך הקודם. בכניסה ישירה לכתובת (בלי היסטוריה) חוזרים לדף הבית */
export function BackButton() {
  const nav = useNavigate();
  const back = () => (window.history.state?.idx > 0 ? nav(-1) : nav('/'));
  return <button className="btn sm back" onClick={back}>→ חזרה</button>;
}
