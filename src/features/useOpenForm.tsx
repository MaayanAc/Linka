import { useCallback } from 'react';
import { latest } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { useRequireLogin } from '../auth/useRequireLogin';
import { isAdmin, myBrands, myInfluencer } from '../domain/selectors';
import { AdminInfluencerForm, AdminOfferForm } from './admin/AdminForms';
import { ADMIN_LOGIN_REQUIRED } from '../lib/constants';
import { BrandAddInfluencerForm, BrandNewForm, BrandOfferForm, BrandUrlForm } from './brand/BrandForms';
import { InfluencerOfferForm, InfluencerRegisterForm } from './influencer/InfluencerForms';

/** כל הטפסים באפליקציה, ואיזה תפקיד צריך כדי לפתוח כל אחד */
const FORMS = {
  'brand-new': { C: BrandNewForm, needs: null },
  'offer-brand': { C: BrandOfferForm, needs: 'brand' },
  'brand-inf': { C: BrandAddInfluencerForm, needs: 'brand' },
  'brand-url': { C: BrandUrlForm, needs: 'brand' },
  'inf-reg': { C: InfluencerRegisterForm, needs: null },
  'offer-inf': { C: InfluencerOfferForm, needs: 'influencer' },
  'inf-new': { C: AdminInfluencerForm, needs: 'admin' },
  'offer-admin': { C: AdminOfferForm, needs: 'admin' },
  'brand-admin': { C: () => <BrandNewForm asAdmin />, needs: 'admin' },
} as const;

export type FormName = keyof typeof FORMS;

export function useOpenForm() {
  const { open } = useModal();
  const toast = useToast();
  const requireLogin = useRequireLogin();
  return useCallback(
    function openForm(name: FormName) {
      // שלב פיתוח: טפסי המנהלת נפתחים בלי התחברות
      if (!ADMIN_LOGIN_REQUIRED && FORMS[name].needs === 'admin') {
        const C = FORMS[name].C;
        return open(<C />);
      }
      requireLogin('צריך להתחבר כדי להמשיך.', () => {
        const { db, me } = latest.current!;
        const f = FORMS[name];
        if (f.needs === 'admin' && !isAdmin(me)) return toast('הפעולה זמינה למנהלות בלבד');
        if (f.needs === 'brand' && !isAdmin(me) && !myBrands(db, me).length) return toast('קודם צריך לפתוח מותג');
        if (f.needs === 'influencer' && !myInfluencer(db, me)) return openForm('inf-reg');
        const C = f.C;
        open(<C />);
      });
    },
    [open, toast, requireLogin],
  );
}
