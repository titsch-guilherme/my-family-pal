import { localizePath, webAppEntry, type SiteLocale } from '@mfp/web-navigation';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Route, Routes } from 'react-router';
import { EntryScreen } from '@mfp/ui';
import { ConsentUi, useConsent } from '../modules/consent/index.ts';
import { INVITE_TEXTS, useInviteLocale } from '../modules/invite-fallback/index.ts';
import { PAGE_PATHS, SiteLayout, SiteProvider, type CtaPlacement, type SiteContextValue } from '../modules/marketing/index.ts';
import { WaitlistSignup } from '../modules/waitlist/index.ts';
import { BRAND_LOGOS } from './brand.ts';
import { BUILD_YEAR } from './build-info.ts';
import { decideLanguage, dismissHint, hintDismissed, saveLanguage, savedLanguage } from './language.ts';
import { LanguageHint } from './LanguageHint.tsx';
import { PAGES, type PageDefinition } from './pages.tsx';
import { useSettings } from './settings.ts';

const secure = () => typeof window !== 'undefined' && window.location.protocol === 'https:';

/** Language rules on the client (RF-LND-IDIOMA-002/-003/-005), see `decideLanguage`. */
function useLanguagePreference(page: PageDefinition) {
  const [showHint, setShowHint] = useState(false);
  useEffect(() => {
    const decision = decideLanguage({
      locale: page.locale,
      alternates: page.alternates,
      saved: savedLanguage(document),
      browserLanguages: navigator.languages ?? [navigator.language],
      hintDismissed: hintDismissed(document),
      personalLink: page.personalLink === true,
    });
    if (decision.kind === 'redirect') window.location.replace(decision.to + window.location.search + window.location.hash);
    else setShowHint(decision.hint);
  }, [page]);
  const dismiss = useCallback(() => {
    dismissHint(document, secure());
    setShowHint(false);
  }, []);
  return { showHint, dismiss };
}

function Page({ page }: { readonly page: PageDefinition }) {
  const settings = useSettings();
  const consent = useConsent();
  const telemetry = useTelemetry();
  const { showHint, dismiss } = useLanguagePreference(page);
  // The invite address has no language version: the whole page, cookie notice included, follows the visitor (DIV-184).
  const inviteLocale = useInviteLocale();
  const locale: SiteLocale = page.id === 'invite' ? inviteLocale : page.locale;

  useEffect(() => {
    document.title = locale === page.locale ? page.title : INVITE_TEXTS[locale].pageTitle;
    document.documentElement.lang = locale;
  }, [page, locale]);

  // One visit per page: on the invite, the language is known only after the first render, and it is not another visit.
  useEffect(() => {
    telemetry.pageView(page.analyticsPath);
  }, [page, telemetry]);

  // GA4 page view once the consent choice is known, and again right after "Accept" (RF-LND-COOKIES-003).
  const consentStatus = consent.choice === undefined ? 'unknown' : (consent.choice?.status ?? 'none');
  useEffect(() => {
    if (consentStatus === 'accepted') consent.analytics.pageView(page.analyticsPath);
  }, [page, consentStatus, consent.analytics]);

  const onLanguageSelect = useCallback((target: SiteLocale, event: MouseEvent<HTMLAnchorElement>) => {
    saveLanguage(document, target, secure());
    // Same section in the other language (RF-LND-IDIOMA-002 "Troca mantém a seção").
    if (window.location.hash) event.currentTarget.href = event.currentTarget.href.split('#')[0] + window.location.hash;
  }, []);

  const policyHref = (anchor: string) => `${localizePath(PAGE_PATHS.privacy, locale)}#${anchor}`;
  const track = useCallback((name: string, params?: Readonly<Record<string, string>>) => consent.analytics.event(name, params), [consent.analytics]);

  const site = useMemo<SiteContextValue>(
    () => ({
      locale,
      mode: settings.mode,
      pageId: page.id === 'invite' ? 'not-found' : page.id,
      buildYear: BUILD_YEAR,
      alternates: page.alternates ?? { 'en-US': '/', 'pt-BR': '/pt-br/' },
      localize: (path) => localizePath(path, locale),
      webAppHref: webAppEntry(locale),
      logos: BRAND_LOGOS,
      storeListings: settings.storeListings,
      onLanguageSelect,
      onCookiePreferences: consent.openPanel,
      renderWaitlist: (placement: CtaPlacement) => (
        <WaitlistSignup locale={locale} policyHref={policyHref('waitlist')} idPrefix={`wl-${placement}`} onJoined={() => track('waitlist_join', { placement })} />
      ),
      track,
    }),
    [locale, settings, page, onLanguageSelect, consent.openPanel, track],
  );

  const Component = page.Component;
  const overlay = <ConsentUi locale={locale} policyHref={policyHref('cookies')} />;
  if (page.id === 'invite') {
    // `/invite/<token>` is an entry page of the app (screen ConviteWeb), not a site page: no site header or footer.
    return (
      <SiteProvider value={site}>
        {overlay}
        <main className="mfp-app mfp-entry-host lp-invite-host" id="content" tabIndex={-1}>
          <EntryScreen className="lp-invite-entry">
            <Component />
          </EntryScreen>
        </main>
      </SiteProvider>
    );
  }
  return (
    <SiteProvider value={site}>
      <SiteLayout
        banner={showHint && page.alternates ? <LanguageHint href={page.alternates['pt-BR']} onAccept={() => saveLanguage(document, 'pt-BR', secure())} onDismiss={dismiss} /> : null}
        overlay={overlay}
      >
        <Component />
      </SiteLayout>
    </SiteProvider>
  );
}

export function App() {
  return (
    <Routes>
      {PAGES.map((page) => (
        <Route key={`${page.locale}:${page.route}`} path={page.route} element={<Page page={page} />} />
      ))}
    </Routes>
  );
}
