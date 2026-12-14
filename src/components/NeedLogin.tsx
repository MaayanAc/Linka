import { useOpenLogin } from '../auth/useRequireLogin';

export function NeedLogin({ msg }: { msg: string }) {
  const openLogin = useOpenLogin();
  return (
    <div className="card empty">
      <h2>{msg}</h2>
      <p>ההרשמה חינמית ולוקחת חצי דקה.</p>
      <button className="btn pri" onClick={() => openLogin()}>התחברות / הרשמה</button>
    </div>
  );
}
