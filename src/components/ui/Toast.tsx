import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

const Ctx = createContext<(text: string) => void>(() => {});

/** הודעה קצרה בתחתית המסך */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState('');
  const [on, setOn] = useState(false);
  const timer = useRef<number>(0);
  const toast = useCallback((t: string) => {
    setText(t);
    setOn(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOn(false), 2200);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className={'toast' + (on ? ' on' : '')} role="status" aria-live="polite">{text}</div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
