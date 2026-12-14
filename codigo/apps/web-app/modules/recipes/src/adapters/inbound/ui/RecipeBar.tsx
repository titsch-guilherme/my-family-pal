import { TopBar, iconButtonClass } from '@mfp/ui';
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

export function Loading() {
  return <p role="status">{t.common.loading}</p>;
}
