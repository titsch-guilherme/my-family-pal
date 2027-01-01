import { EmptyState, FirstLoad, Skeleton, SkeletonShape, SkeletonList, TopBar, iconButtonClass, useOnlineStatus } from '@mfp/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';

/** Large TopBar of the recipe screens: overline "Alimentação", optional back link (`onBack` runs before it leaves; without a link, `onBack` alone is the back button of an inner step) and actions (prototype Receitas). */
export function RecipeBar(props: { readonly title: ReactNode; readonly back?: string; readonly actions?: ReactNode; readonly onBack?: () => void }) {
  return (
    <TopBar
      large
      overline={t.nav.nutrition}
      title={props.title}
      actions={props.actions}
      navigation={
        props.back ? (
          <Link to={props.back} onClick={props.onBack} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        ) : props.onBack ? (
          <button type="button" onClick={props.onBack} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </button>
        ) : undefined
      }
    />
  );
}

/**
 * First load of a recipe screen: nothing for 300 ms, then the skeleton of its own content (RF-APP-DADOS-001 C02 to C04,
 * RN-APP-DADOS-007). `cards`: the recipes in the columns of the list; `item`: the panel, the title and the ingredients;
 * `list`: rows of foods. `what` names it for screen readers. Without connection and with nothing
 * stored there is nothing to wait for: it says so, and the screen opens when the connection returns (DIV-2803).
 */
export function Loading({ shape, what = t.nav.recipes }: { readonly shape: 'cards' | 'item' | 'list'; readonly what?: string }) {
  const online = useOnlineStatus();
  if (!online) return <EmptyState role="status" title={t.data.offlineAction} />;
  const label = t.shell.loadingModule(what);
  const skeleton =
    shape === 'item' ? (
      <ItemSkeleton label={label} />
    ) : shape === 'cards' ? (
      <SkeletonList label={label} rows={6} chip={false} className="mfp-skeleton--grid mfp-skeleton--cards" />
    ) : (
      <SkeletonList label={label} leading={false} chip={false} />
    );
  return <FirstLoad loading skeleton={skeleton} />;
}

/** A recipe in its two columns (one on a phone): the calories panel, then the title and the ingredients. */
function ItemSkeleton({ label }: { readonly label: string }) {
  return (
    <Skeleton label={label} className="mfp-skeleton--split">
      <SkeletonShape kind="block" className="mfp-skeleton__shape--panel" />
      <div className="mfp-nutri-stack" aria-hidden="true">
        <SkeletonShape kind="title" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="mfp-skeleton__row">
            <span className="mfp-skeleton__lines">
              <SkeletonShape kind="text" />
              <SkeletonShape kind="text-sm" />
            </span>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}
