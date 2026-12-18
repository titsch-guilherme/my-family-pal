import { TopBar, iconButtonClass } from '@mfp/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { t } from './texts.ts';

/** Large TopBar of the food screens: overline "Alimentação" (or another given), optional back link and actions (prototype Alimentos). */
export function FoodBar(props: { readonly title: ReactNode; readonly back?: string; readonly actions?: ReactNode; readonly overline?: string }) {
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

export function Loading() {
  return <p role="status">{t.common.loading}</p>;
}
