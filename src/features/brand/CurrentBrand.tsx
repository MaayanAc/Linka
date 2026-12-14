import { createContext, useContext, useState, type ReactNode } from 'react';
import { useData } from '../../data/DataContext';
import { isAdmin, myBrands } from '../../domain/selectors';

const Ctx = createContext<{ sel: string | null; setSel: (id: string) => void }>({ sel: null, setSel: () => {} });

export function CurrentBrandProvider({ children }: { children: ReactNode }) {
  const [sel, setSel] = useState<string | null>(null);
  return <Ctx.Provider value={{ sel, setSel }}>{children}</Ctx.Provider>;
}

/** המותג שנבחר בממשק המותג. מנהלת יכולה לבחור כל מותג; בעלי מותג רק את שלהם */
export function useCurrentBrand() {
  const { db, me } = useData();
  const { sel, setSel } = useContext(Ctx);
  const list = isAdmin(me) ? db.brands : myBrands(db, me);
  const id = sel && list.some((b) => b.id === sel) ? sel : list[0]?.id || null;
  return { brandId: id, brand: list.find((b) => b.id === id), list, setBrand: setSel };
}
