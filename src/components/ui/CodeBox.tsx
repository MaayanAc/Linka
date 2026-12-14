import { useActions } from '../../domain/useActions';

/** קוד קופון עם כפתור העתקה */
export function CodeBox({ code, offerId, small }: { code: string; offerId?: string; small?: boolean }) {
  const { copy } = useActions();
  return (
    <div className={'code' + (small ? ' sm' : '')}>
      <kbd>{code}</kbd>
      <button type="button" className={'btn ' + (small ? 'sm' : 'pri')} onClick={() => copy(code, offerId)}>העתק</button>
    </div>
  );
}
