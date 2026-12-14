import { useState, type FormEvent, type ReactNode } from 'react';
import { useModal } from '../ui/Modal';

export type FormValues = Record<string, string>;

/**
 * טופס בתוך חלון קופץ: אוסף את הערכים, מציג שגיאה אם onSubmit זורק,
 * וסוגר את החלון אם הכול הצליח.
 */
export function ModalForm({ title, intro, submitLabel, onSubmit, children }: {
  title: string;
  intro?: string;
  submitLabel: string;
  onSubmit: (d: FormValues) => Promise<void> | void;
  children: ReactNode;
}) {
  const { close } = useModal();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as FormValues;
    setErr('');
    setBusy(true);
    try {
      await onSubmit(d);
      close();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>{title}</h2>
      {intro && <p className="meta">{intro}</p>}
      <form onSubmit={submit}>
        {children}
        <div className="err">{err}</div>
        <button className="btn pri wide" disabled={busy}>{submitLabel}</button>
      </form>
    </>
  );
}
