import { TYPES } from '../../lib/constants';
import { DAY } from '../../lib/constants';
import { toLocalInput } from '../../lib/utils';

/** שדות משותפים לכל טופסי הוספת הטבה */
export function OfferFields({ withType = true }: { withType?: boolean }) {
  const t = Date.now();
  return (
    <>
      {withType && (
        <label>סוג ההטבה
          <select name="type">{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
      )}
      <div className="f2">
        <label>קוד קופון<input name="code" autoComplete="off" dir="ltr" /></label>
        <label>גובה ההנחה<input name="discount" placeholder="למשל 15% או 50 ₪" /></label>
      </div>
      {withType && <label>קישור רכישה<input name="link" type="url" dir="ltr" placeholder="https://" /></label>}
      <div className="f2">
        <label>התחלה<input name="start" type="datetime-local" defaultValue={toLocalInput(t)} /></label>
        <label>סיום (חובה, לטיימר)<input name="end" type="datetime-local" required defaultValue={toLocalInput(t + 7 * DAY)} /></label>
      </div>
      {withType && <label>תנאי מימוש<textarea name="terms" placeholder="למשל: בקנייה מעל 150 ₪" /></label>}
    </>
  );
}

/** שדות פרופיל משפיענית */
export function InfluencerFields({ withBio = true }: { withBio?: boolean }) {
  return (
    <>
      <label>שם המשפיענית<input name="name" required /></label>
      <div className="f2">
        <label>עמוד אינסטגרם<input name="instagram" dir="ltr" placeholder="@handle" /></label>
        <label>עמוד טיקטוק<input name="tiktok" dir="ltr" placeholder="@handle" /></label>
      </div>
      <p className="note">חובה למלא לפחות רשת חברתית אחת.</p>
      {withBio && <label>ביו קצר<textarea name="bio" /></label>}
    </>
  );
}

export const BrandOptions = ({ brands }: { brands: { id: string; name: string }[] }) => (
  <>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</>
);
