import { useNavigate } from 'react-router-dom';
import { useData } from '../../data/DataContext';
import { ModalForm } from '../../components/forms/ModalForm';
import { InfluencerFields, OfferFields } from '../../components/forms/OfferFields';
import { useToast } from '../../components/ui/Toast';
import { buildOffer, influencerData } from '../../domain/offers';
import { isAdmin } from '../../domain/selectors';
import { announceOffer, log, notify, resolveMissing, saveOffer } from '../../domain/useActions';
import { CATS } from '../../lib/constants';
import { now, validUrl } from '../../lib/utils';
import type { OfferType } from '../../types';
import { useCurrentBrand } from './CurrentBrand';

/** פתיחת מותג חדש (בעלי מותג) או הוספת מותג (מנהלת) */
export function BrandNewForm({ asAdmin = false }: { asAdmin?: boolean }) {
  const { store, me } = useData();
  const toast = useToast();
  const nav = useNavigate();
  const { setBrand } = useCurrentBrand();
  const admin = asAdmin || isAdmin(me);
  return (
    <ModalForm title={admin ? 'הוספת מותג' : 'פתיחת מותג חדש'} submitLabel="שמירת המותג" onSubmit={async (d) => {
      const name = d.name.trim();
      if (!name) throw new Error('חסר שם מותג.');
      if (!validUrl(d.url)) throw new Error('חובה להזין קישור תקין לאתר הרשמי (מתחיל ב-https://).');
      const id = store.newId('brands');
      await store.add('brands', { id, name, nameEn: (d.nameEn || '').trim(), category: d.category, url: d.url.trim(), desc: (d.desc || '').trim(), ownerUid: admin ? null : me!.uid, createdAt: now() });
      notify('all', 'מותג חדש הצטרף', `${name} הצטרף ל-LINKA`, { topic: 'new_brands', brandId: id });
      resolveMissing(id, [d.name, d.nameEn], name);
      log('brand_create', { brandId: id });
      setBrand(id);
      toast('המותג נשמר');
      if (!admin) nav('/dashboard/brand');
    }}>
      <div className="f2">
        <label>שם המותג בעברית<input name="name" required /></label>
        <label>שם באנגלית<input name="nameEn" dir="ltr" /></label>
      </div>
      <label>קטגוריה<select name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>קישור לאתר הרשמי (חובה)<input name="url" type="url" required dir="ltr" placeholder="https://" /></label>
      <label>תיאור קצר<textarea name="desc" /></label>
    </ModalForm>
  );
}

/** הוספת קוד קופון על ידי המותג: מתפרסם מיד */
export function BrandOfferForm() {
  const { db, me } = useData();
  const toast = useToast();
  const { brandId } = useCurrentBrand();
  const infs = db.influencers.filter((i) => (i.brandIds || []).includes(brandId!));
  return (
    <ModalForm title="הוספת קוד קופון" submitLabel="פרסום ההטבה" onSubmit={async (d) => {
      await saveOffer(buildOffer({ ...d, brandId: brandId!, type: d.type as OfferType }, 'active', 'brand', me!.uid));
      announceOffer(brandId!);
      toast('ההטבה פורסמה');
    }}>
      <label>משפיענית (רק משפיעניות המשויכות למותג)
        <select name="influencerId">
          <option value="">קוד עצמאי של המותג, ללא משפיענית</option>
          {infs.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </label>
      <OfferFields />
    </ModalForm>
  );
}

/** מותג מוסיף משפיענית חדשה + הקוד שלה בפעולה אחת */
export function BrandAddInfluencerForm() {
  const { store, me } = useData();
  const toast = useToast();
  const { brandId } = useCurrentBrand();
  return (
    <ModalForm title="הוספת משפיענית למותג" intro="בלחיצה אחת המשפיענית נשמרת והקוד שלה מתפרסם מיד כפעיל." submitLabel="שמירה ופרסום" onSubmit={async (d) => {
      const x = influencerData(d);
      const o = buildOffer({ ...d, brandId: brandId!, type: 'code' }, 'active', 'brand', me!.uid);
      const id = store.newId('influencers');
      await store.add('influencers', { id, ...x, brandIds: [brandId!], ownerUid: null, createdByBrand: brandId! });
      o.pub.influencerId = id;
      await saveOffer(o);
      notify('all', 'משפיענית חדשה הצטרפה', `${x.name} הצטרפה ל-LINKA`, { topic: 'new_influencers' });
      announceOffer(brandId!);
      toast('המשפיענית נשמרה והקוד פורסם');
    }}>
      <InfluencerFields withBio={false} />
      <OfferFields withType={false} />
    </ModalForm>
  );
}

export function BrandUrlForm() {
  const { store } = useData();
  const toast = useToast();
  const { brand } = useCurrentBrand();
  return (
    <ModalForm title="עריכת לינק לאתר" submitLabel="שמירה" onSubmit={async (d) => {
      if (!validUrl(d.url)) throw new Error('הקישור לא תקין.');
      await store.update('brands', brand!.id, { url: d.url.trim() });
      log('brand_url', { brandId: brand!.id });
      toast('הקישור עודכן');
    }}>
      <label>קישור לאתר הרשמי<input name="url" type="url" required dir="ltr" defaultValue={brand?.url} /></label>
    </ModalForm>
  );
}
