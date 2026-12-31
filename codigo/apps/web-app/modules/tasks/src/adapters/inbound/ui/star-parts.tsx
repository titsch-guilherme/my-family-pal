// What the screens of stars and rewards share.

import { EmptyState, Button, SkeletonList, isWaitingForNetwork } from '@mfp/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import type { BoardContext } from '../../../domain/board.ts';
import { ICON } from './icons.tsx';
import { t } from './texts.ts';
import { starsWord } from './view.ts';

export const STARS_PATH = '/tasks/stars';
export const REWARDS_PATH = '/tasks/rewards';
export const starsPath = (memberId: string) => `${STARS_PATH}?${new URLSearchParams({ member: memberId })}`;
export const rewardsPath = (memberId: string) => `${REWARDS_PATH}?${new URLSearchParams({ member: memberId })}`;
/** Where an adult answers what was asked for. */
export const REQUESTS_PATH = `${REWARDS_PATH}?requests=1`;

/** A number of stars, as the row of a task shows it. */
export const StarCount = ({ count }: { readonly count: number }) => (
  <span className="mfp-task-item__stars">
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON.star} />
    </svg>
    {numberText(count)}
    <span className="mfp-visually-hidden"> {starsWord(count)}</span>
  </span>
);

/** With the minus sign, which a screen reader says and the hyphen does not. */
export const numberText = (n: number): string => (n < 0 ? `−${-n}` : String(n));

type Read = Pick<UseQueryResult, 'isLoadingError' | 'isPending' | 'fetchStatus' | 'refetch'>;

/** What shows while there is no data: loading, no connection or a failure. */
export function NotLoaded({ context, reads }: { readonly context: Read & { readonly isSuccess: boolean; readonly isFetching: boolean; readonly data: BoardContext | null | undefined }; readonly reads: ReadonlyArray<Read> }) {
  const all = context.data ? reads : [context];
  if (all.some((read) => read.isLoadingError) || (context.isSuccess && !context.isFetching && !context.data)) {
    return <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => all.forEach((read) => void read.refetch())}>{t.common.retry}</Button>} />;
  }
  if (all.some((read) => isWaitingForNetwork(read))) return <EmptyState role="status" title={t.data.offlineAction} />;
  return <SkeletonList label={t.common.loading} chip={false} />;
}
