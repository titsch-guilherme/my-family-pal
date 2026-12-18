// Preferências (TELA-IDF-PREFERENCIAS, r27 and r28 of module 01; IDF-P-25 and IDF-P-28): the preferences of the account
// that uses the app, valid on all its devices. The adult opens it from the own profile; the dependent with a linked
// account, from the Family tab. Prototype 05-design/telas/3-aprovado/identidade-e-familia/Preferencias.
//
// This first version has "Personalizar navegação" (RF-APP-NAV-010); "Idioma" (RF-IDF-MEMBRO-011) and "Unidades"
// (RF-IDF-MEMBRO-012) come with the web screens of ADR-0082, after the service stores them.

import { ListItemContent, ProgressBar, Screen, TopBar, iconButtonClass, listItemClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Link } from 'react-router';
import { BackIcon } from './icons.tsx';
import { useMyContext } from './state.ts';
import { t } from './texts.ts';

export function PreferencesPage() {
  const context = useMyContext();
  if (context.isPending) return <ProgressBar label={t.common.loading} />;
  const family = context.data?.family ?? null;
  const dependent = family?.kind === 'dependent';
  const back = family && !dependent ? routes.family.member(family.memberId) : family ? routes.family.root() : routes.account.profile();

  return (
    <Screen
      centered
      gap={4}
      topBar={
        <TopBar
          title={t.preferences.title}
          navigation={
            <Link to={back} className={iconButtonClass('outline')} aria-label={t.common.back}>
              <BackIcon />
            </Link>
          }
        />
      }
    >
      <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
        {t.preferences.subtitle}
      </p>
      <ul className="mfp-list mfp-list--divided" aria-label={t.preferences.title}>
        {family ? (
          <li>
            <Link to={routes.navigation.customize()} className={listItemClass()}>
              <ListItemContent title={t.navigation.customize} meta={t.preferences.navigationMeta} chevron />
            </Link>
          </li>
        ) : null}
      </ul>
      {dependent ? (
        <p className="mfp-text-caption mfp-text-secondary" style={{ margin: 0, lineHeight: 1.5 }}>
          {t.preferences.dependentNote}
        </p>
      ) : null}
    </Screen>
  );
}
