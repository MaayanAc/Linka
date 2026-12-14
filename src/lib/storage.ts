/** עטיפה בטוחה ל-localStorage / sessionStorage (לא קורסת בגלישה פרטית) */
const mk = (getStore: () => Storage) => ({
  get<T>(k: string, d: T): T {
    try {
      const v = getStore().getItem(k);
      return v == null ? d : (JSON.parse(v) as T);
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      getStore().setItem(k, JSON.stringify(v));
    } catch {
      /* אחסון לא זמין */
    }
  },
  clear() {
    try {
      getStore().clear();
    } catch {
      /* ignore */
    }
  },
});

export const ls = mk(() => localStorage);
export const ss = mk(() => sessionStorage);
