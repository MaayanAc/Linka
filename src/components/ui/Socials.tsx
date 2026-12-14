import type { Influencer } from '../../types';
import { handle } from '../../lib/utils';

export function Socials({ inf }: { inf?: Influencer }) {
  if (!inf) return null;
  const ig = handle(inf.instagram), tt = handle(inf.tiktok);
  return (
    <div className="soc">
      {ig && <a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener">אינסטגרם <bdi dir="ltr">@{ig}</bdi></a>}
      {tt && <a href={`https://www.tiktok.com/@${tt}`} target="_blank" rel="noopener">טיקטוק <bdi dir="ltr">@{tt}</bdi></a>}
    </div>
  );
}
