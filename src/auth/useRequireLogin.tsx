import { useCallback } from 'react';
import { latest } from '../data/DataContext';
import { useModal } from '../components/ui/Modal';
import { AuthForm } from './AuthForm';

/**
 * מריץ פעולה רק למשתמש מחובר. אם לא מחובר: פותח חלון התחברות,
 * ואחרי ההתחברות מריץ את הפעולה אוטומטית.
 */
export function useRequireLogin() {
  const { open } = useModal();
  return useCallback(
    (msg: string, action: () => void) => {
      if (latest.current?.me) action();
      else open(<AuthForm msg={msg} after={action} />);
    },
    [open],
  );
}

export function useOpenLogin() {
  const { open } = useModal();
  return useCallback((msg = '') => open(<AuthForm msg={msg} />), [open]);
}
