import { useData } from '../../data/DataContext';
import { ModalForm } from '../../components/forms/ModalForm';
import { BrandOptions, InfluencerFields, OfferFields } from '../../components/forms/OfferFields';
import { useToast } from '../../components/ui/Toast';
import { buildOffer, influencerData } from '../../domain/offers';
import { byId } from '../../domain/selectors';
import { announceOffer, log, notify, saveOffer } from '../../domain/useActions';
import type { OfferType } from '../../types';

export function AdminInfluencerForm() {
  const { store } = useData();
  const toast = useToast();
  return (
    <ModalForm title="הוספת משפיענית" submitLabel="שמירה" onSubmit={async (d) => {
      const x = influencerData(d);
      const id = store.newId('influencers');
      await store.add('influencers', { id, ...x, brandIds: [], ownerUid: null });
      notify('all', 'משפיענית חדשה הצטרפה', `${x.name} הצטרפה ל-LINKA`, { topic: 'new_influencers' });
      log('influencer_create', { influencerId: id });
      toast('המשפיענית נשמרה');
    }}>
      <InfluencerFields />
    </ModalForm>
  );
}

export function AdminOfferForm() {
  const { db, me, store } = useData();
  const toast = useToast();
  return (
    <ModalForm title="הוספת קוד קופון" submitLabel="פרסום ההטבה" onSubmit={async (d) => {
      await saveOffer(buildOffer({ ...d, brandId: d.brandId, type: d.type as OfferType }, 'active', 'admin', me?.uid ?? 'admin-open'));
      const i = byId(db, 'influencers', d.influencerId);
      if (i && !(i.brandIds || []).includes(d.brandId)) await store.arr('influencers', i.id, 'brandIds', d.brandId);
      announceOffer(d.brandId);
      toast('ההטבה פורסמה');
    }}>
      <label>מותג<select name="brandId" required><BrandOptions brands={db.brands} /></select></label>
      <label>משפיענית
        <select name="influencerId">
          <option value="">קוד עצמאי של המותג</option>
          {db.influencers.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </label>
      <OfferFields />
    </ModalForm>
  );
}
