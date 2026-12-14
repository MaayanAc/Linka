import { useNavigate } from 'react-router-dom';
import { useData } from '../../data/DataContext';
import { ModalForm } from '../../components/forms/ModalForm';
import { BrandOptions, InfluencerFields, OfferFields } from '../../components/forms/OfferFields';
import { useToast } from '../../components/ui/Toast';
import { buildOffer, influencerData } from '../../domain/offers';
import { byId, myInfluencer } from '../../domain/selectors';
import { log, notify, saveOffer } from '../../domain/useActions';
import type { OfferType } from '../../types';

/** פתיחת פרופיל משפיענית שמקושר לחשבון */
export function InfluencerRegisterForm() {
  const { db, me, store } = useData();
  const toast = useToast();
  const nav = useNavigate();
  return (
    <ModalForm title="הרשמת משפיענית חדשה" intro="פתיחת פרופיל משפיענית בחינם. הפרופיל מקושר לחשבון שלך." submitLabel="יצירת הפרופיל" onSubmit={async (d) => {
      if (myInfluencer(db, me)) throw new Error('כבר יש לך פרופיל משפיענית.');
      const x = influencerData(d);
      const id = store.newId('influencers');
      await store.add('influencers', { id, ...x, brandIds: [], ownerUid: me!.uid });
      notify('all', 'משפיענית חדשה הצטרפה', `${x.name} הצטרפה ל-LINKA`, { topic: 'new_influencers' });
      notify('admin', 'משפיענית חדשה נרשמה', x.name);
      log('influencer_register', { influencerId: id });
      toast('הפרופיל נוצר');
      nav('/dashboard/influencer');
    }}>
      <InfluencerFields />
    </ModalForm>
  );
}

/** משפיענית מעלה קוד: נשמר כ"ממתין לאישור" והמותג מקבל התראה */
export function InfluencerOfferForm() {
  const { db, me } = useData();
  const toast = useToast();
  return (
    <ModalForm title="הוספת קוד קופון" intro='הקוד יישמר בסטטוס "ממתין לאישור" והמותג יקבל התראה.' submitLabel="שליחה לאישור המותג" onSubmit={async (d) => {
      const inf = myInfluencer(db, me)!;
      await saveOffer(buildOffer({ ...d, influencerId: inf.id, type: d.type as OfferType, brandId: d.brandId }, 'pending', 'influencer', me!.uid));
      const b = byId(db, 'brands', d.brandId);
      notify('brand:' + d.brandId, 'קוד חדש ממתין לאישור', `${inf.name} העלתה קוד חדש ל${b?.name || 'מותג'}`, { offerId: null });
      toast('הקוד נשלח לאישור המותג');
    }}>
      <label>מותג משויך<select name="brandId" required><BrandOptions brands={db.brands} /></select></label>
      <OfferFields />
    </ModalForm>
  );
}
