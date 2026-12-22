import { useCallback, useEffect, useRef, useState } from 'react';
import { useData } from '../../data/DataContext';
import { useModal } from '../../components/ui/Modal';
import { useRequireLogin } from '../../auth/useRequireLogin';
import { CodeBox } from '../../components/ui/CodeBox';
import { Timer } from '../../components/ui/Timer';
import { byId, fullOffer } from '../../domain/selectors';
import { log, useActions } from '../../domain/useActions';
import { DEMO_TAG, TYPES } from '../../lib/constants';

/** חלון חשיפת ההטבה: קוד, הנחה, תנאים, טיימר וכפתור לרכישה */
function RevealSheet({ oid }: { oid: string }) {
  const { db, store } = useData();
  const { report } = useActions();
  const [reported, setReported] = useState(false);
  const counted = useRef(false);
  const o0 = byId(db, 'offers', oid);
  const o = o0 && fullOffer(db, o0);
  const loaded = !!o && o.code !== undefined;

  useEffect(() => {
    if (!loaded || counted.current) return;
    counted.current = true;
    store.incr('offers', oid, 'stats.reveals');
    log('reveal', { offerId: oid, brandId: o!.brandId, influencerId: o!.influencerId || null });
  }, [loaded, oid, o, store]);

  if (!o) return <p>ההטבה לא נמצאה.</p>;
  if (!loaded) return <p className="meta">טוען את פרטי ההטבה…</p>;
  const b = byId(db, 'brands', o.brandId), inf = byId(db, 'influencers', o.influencerId);
  const href = o.link || b?.url || '#';
  return (
    <>
      {o.isDemo && <span className="badge demo">{DEMO_TAG}</span>}
      <div className="meta">{b?.name}{inf ? ` · ${inf.name}` : ' · הטבת המותג'}</div>
      <h2 style={{ margin: '4px 0 2px' }}>{TYPES[o.type]}</h2>
      {o.discount ? <div className="big">{o.discount} הנחה</div> : <div className="meta">קישור אישי לשיוך הרכישה למשפיענית</div>}
      {o.code && <div style={{ marginTop: 16 }}><div className="meta">קוד הקופון</div><CodeBox code={o.code} offerId={oid} /></div>}
      {o.terms && <p><b>תנאי מימוש:</b> {o.terms}</p>}
      <div className="tline" style={{ fontSize: 16, margin: '12px 0' }}><span>נותרו עד סוף ההטבה</span><Timer end={o.end} /></div>
      <div className="stack2" style={{ gap: 10 }}>
        <a className="btn acc wide" href={href} target="_blank" rel="noopener" onClick={() => { store.incr('offers', oid, 'stats.clicks'); log('click', { offerId: oid }); }}>
          מעבר לרכישה באתר {b?.name || 'המותג'} ↗
        </a>
        <button className="btn no wide" disabled={reported} onClick={() => { report(oid); setReported(true); }}>
          {reported ? 'תודה, הדיווח נשלח' : 'דיווח על קוד לא תקין'}
        </button>
      </div>
    </>
  );
}

export function useReveal() {
  const { open } = useModal();
  const requireLogin = useRequireLogin();
  return useCallback(
    (oid: string) => requireLogin('כדי לחשוף את ההטבה צריך חשבון חינמי. אחרי ההרשמה נחזיר אותך בדיוק לכאן.', () => open(<RevealSheet oid={oid} />)),
    [open, requireLogin],
  );
}
