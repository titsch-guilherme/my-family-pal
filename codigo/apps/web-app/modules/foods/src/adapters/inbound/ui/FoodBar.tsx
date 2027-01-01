import { EmptyState, FirstLoad, Skeleton, SkeletonDetail, SkeletonList, SkeletonShape, TopBar, iconButtonClass, useOnlineStatus } from '@mfp/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';

/** Large TopBar of the food screens: overline "Alimentação" (or another given), optional back link and actions (prototype Alimentos). */
export function FoodBar(props: { readonly title: ReactNode; readonly back?: string; /** Runs before `back` leaves. */ readonly onBack?: () => void; readonly navigation?: ReactNode; readonly actions?: ReactNode; readonly overline?: string }) {
  return (
    <TopBar
      large
      overline={props.overline ?? t.nav.nutrition}
      title={props.title}
      actions={props.actions}
      navigation={
        props.back ? (
          <Link to={props.back} onClick={props.onBack} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        ) : (
          props.navigation
        )
      }
    />
  );
}

/**
 * First load of a food screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `list`: rows without an avatar; `item`: the nutrition panel and lines (a food, an entry, a meal);
 * `day`: the summary of the day and four meals. `what` names it for screen readers. Without connection and with nothing
 * stored there is nothing to wait for: it says so, and the screen opens when the connection returns (DIV-2803).
 */
export function Loading({ shape = 'list', what = t.nav.foods }: { readonly shape?: 'list' | 'item' | 'day'; readonly what?: string }) {
  const online = useOnlineStatus();
  if (!online) return <EmptyState role="status" title={t.data.offlineAction} />;
  const label = t.shell.loadingModule(what);
  const skeleton =
    shape === 'day' ? (
      <DaySkeleton label={label} />
    ) : shape === 'item' ? (
      <SkeletonDetail label={label} media="block" className="mfp-skeleton--panel" />
    ) : (
      <SkeletonList label={label} leading={false} chip={false} className="mfp-skeleton--cards" />
    );
  return <FirstLoad loading skeleton={skeleton} />;
}

/** The Diário in its two columns (one on a phone): the day's summary, then each meal's name and items. */
function DaySkeleton({ label }: { readonly label: string }) {
  return (
    <Skeleton label={label} className="mfp-skeleton--split">
      <SkeletonShape kind="block" className="mfp-skeleton__shape--summary" />
      <div className="mfp-nutri-stack" aria-hidden="true">
        {[0, 1, 2, 3].map((meal) => (
          <div key={meal} className="mfp-skeleton__card mfp-skeleton__card--meal">
            <SkeletonShape kind="title" />
            <SkeletonShape kind="text" />
            <SkeletonShape kind="text-sm" />
          </div>
        ))}
      </div>
    </Skeleton>
  );
}
