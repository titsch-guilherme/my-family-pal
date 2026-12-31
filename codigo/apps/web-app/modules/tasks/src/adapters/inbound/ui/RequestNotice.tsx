import { Banner } from '@mfp/ui';
import { Link } from 'react-router';
import type { BoardContext } from '../../../domain/board.ts';
import type { RewardRequest } from '../../../domain/stars.ts';
import { Glyph, rewardIcon } from './icons.tsx';
import { REQUESTS_PATH } from './star-parts.tsx';
import { t } from './texts.ts';
import { nameOf } from './view.ts';

export const GiftIcon = () => (
  <span className="mfp-banner__icon">
    <Glyph d={rewardIcon(null)} />
  </span>
);

/** Somebody waits for an answer: a quiet notice, on the board and on the rewards (RN-TAR-ESTRELA-012). */
export function RequestNotice({ context, requests }: { readonly context: BoardContext; readonly requests: ReadonlyArray<RewardRequest> }) {
  const [first, second] = requests;
  if (!first) return null;
  return (
    <Banner
      icon={<GiftIcon />}
      actions={
        <Link to={REQUESTS_PATH} className="mfp-button mfp-button--secondary mfp-button--sm">
          {t.tasks.seeRequest}
        </Link>
      }
    >
      {second ? t.tasks.requestsWaiting(requests.length) : t.tasks.requestToast(nameOf(context, first.memberId), first.title)}
    </Banner>
  );
}
