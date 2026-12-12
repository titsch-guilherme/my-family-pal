import { TopBar, iconButtonClass, useWindowSizeClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';

/** TopBar of a detail pane: the back link only while list and detail do not fit side by side (< 840 px). */
export function DetailBar(props: { readonly title: ReactNode; readonly actions?: ReactNode }) {
  const size = useWindowSizeClass();
  const stacked = size === 'compact' || size === 'medium';
  return (
    <TopBar
      title={props.title}
      actions={props.actions}
      navigation={
        stacked ? (
          <Link to={routes.family.root()} className={iconButtonClass('outline')} aria-label={t.common.backToFamily}>
            <BackIcon />
          </Link>
        ) : undefined
      }
    />
  );
}
