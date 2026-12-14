import { useEffect, useState } from 'react';
import { fmtLeft } from '../../lib/utils';

/** ספירה לאחור עד סוף ההטבה, מתעדכנת כל שנייה */
export function Timer({ end }: { end: number }) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setT(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const ms = end - t;
  return <span className={'timer' + (ms > 0 && ms < 36e5 ? ' low' : '')}>{fmtLeft(ms)}</span>;
}
