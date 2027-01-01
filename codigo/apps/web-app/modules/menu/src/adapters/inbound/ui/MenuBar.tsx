import { EmptyState, FirstLoad, Skeleton, SkeletonDetail, SkeletonList, SkeletonShape, TopBar, iconButtonClass, useOnlineStatus } from '@mfp/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';

/** Large TopBar of the menu screens: overline "Alimentação", or what the caller says, optional back link and actions (prototype Cardapio). */
export function MenuBar(props: { readonly title: ReactNode; readonly overline?: string; readonly back?: string; readonly actions?: ReactNode }) {
  return (
    <TopBar
      large
      overline={props.overline ?? t.nav.nutrition}
      title={props.title}
      actions={props.actions}
      navigation={
        props.back ? (
          <Link to={props.back} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        ) : undefined
      }
    />
  );
}

/**
 * First load of a menu screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `week`: the coverage panel and the day's meal cards; `day`: the title and the cards; `meal`: one
 * meal; `list`: the rows of a sheet. `what` names it for screen readers. Without connection and with
 * nothing stored there is nothing to wait for: it says so, and the screen opens when the connection returns (DIV-2804).
 */
export function Loading({ shape, what = t.nav.menuSection }: { readonly shape: 'week' | 'day' | 'meal' | 'list'; readonly what?: string }) {
  const online = useOnlineStatus();
  if (!online) return <EmptyState role="status" title={t.data.offlineAction} />;
  const label = t.shell.loadingModule(what);
  const skeleton =
    shape === 'list' ? (
      <SkeletonList label={label} leading={false} chip={false} />
    ) : shape === 'meal' ? (
      <SkeletonDetail label={label} media="block" className="mfp-skeleton--panel" />
    ) : shape === 'day' ? (
      <Skeleton label={label}>
        <DayCards />
      </Skeleton>
    ) : (
      <Skeleton label={label} className="mfp-skeleton--split">
        <SkeletonShape kind="block" className="mfp-skeleton__shape--summary" />
        <DayCards />
      </Skeleton>
    );
  return <FirstLoad loading skeleton={skeleton} />;
}

/** The title of a day and its meal cards. */
const DayCards = () => (
  <div className="mfp-nutri-stack" aria-hidden="true">
    <SkeletonShape kind="title" />
    <SkeletonShape kind="block" className="mfp-skeleton__shape--meal" />
    <SkeletonShape kind="block" className="mfp-skeleton__shape--meal" />
    <SkeletonShape kind="block" className="mfp-skeleton__shape--meal" />
  </div>
);
