import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface ModalApi {
  open: (content: ReactNode) => void;
  close: () => void;
}
const Ctx = createContext<ModalApi>({ open: () => {}, close: () => {} });

/** חלון קופץ אחד לכל האפליקציה */
export function ModalProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ReactNode>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const loc = useLocation();
  const close = useCallback(() => setContent(null), []);
  const open = useCallback((c: ReactNode) => setContent(c), []);

  // סגירה במעבר דף (אבל לא בטעינה הראשונה)
  const lastPath = useRef(loc.pathname);
  useEffect(() => {
    if (lastPath.current !== loc.pathname) setContent(null);
    lastPath.current = loc.pathname;
  }, [loc.pathname]);
  useEffect(() => {
    if (!content) return;
    const t = setTimeout(() => (sheet.current?.querySelector<HTMLElement>('input:not([type=hidden]),select') || sheet.current?.querySelector<HTMLElement>('.btn'))?.focus(), 30);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', esc);
    return () => {
      clearTimeout(t);
      removeEventListener('keydown', esc);
    };
  }, [content, close]);

  return (
    <Ctx.Provider value={{ open, close }}>
      {children}
      {content != null && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="sheet" role="dialog" aria-modal="true" ref={sheet}>
            <button className="x" onClick={close} aria-label="סגירה">×</button>
            {content}
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useModal = () => useContext(Ctx);
