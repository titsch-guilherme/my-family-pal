// Header and footer of every landing page, the 404 and the legal pages included (RN-LND-INICIO-014/-015).

import { SiteFooter, SiteHeader } from '@mfp/ui';
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import type { Locale } from '../../../domain/locale.ts';
import { CHROME, CONTACT_EMAIL, LANGUAGE_NAMES, PAGE_PATHS, type PageId } from '../../../domain/site.ts';
import { useSite } from './site-context.tsx';

const LOCALES: readonly Locale[] = ['en-US', 'pt-BR'];

export interface SiteLayoutProps {
  /** Strip right under the header (language suggestion). */
  readonly banner?: ReactNode;
  /** Cookie notice: first in the page, because below 840 px it sits above the header; fixed on wider screens. */
  readonly overlay?: ReactNode;
  readonly children: ReactNode;
}

export function SiteLayout({ banner, overlay, children }: SiteLayoutProps) {
  const site = useSite();
  const t = CHROME[site.locale];
  // The page is static: between two publications the year turns, so the browser corrects the one of the build (DIV-2884).
  const [year, setYear] = useState(site.buildYear);
  useEffect(() => setYear(new Date().getFullYear()), []);
  const other: Locale = site.locale === 'en-US' ? 'pt-BR' : 'en-US';
  const link = (id: Exclude<PageId, 'not-found'>, label: string, hash = '') => ({
    label,
    href: `${site.localize(PAGE_PATHS[id])}${hash}`,
    current: site.pageId === id && hash === '',
  });
  // "Sign in" is a plain link inside the generic SiteHeader: measured here by delegation (RF-LND-COOKIES-003).
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const anchor = (event.target as Element).closest?.('a');
    if (anchor?.closest('.mfp-site-header') && anchor.getAttribute('href') === site.webAppHref) site.track('cta_click', { target: 'sign-in' });
  };

  return (
    <div className="lp-page mfp-app" onClickCapture={onClickCapture}>
      {overlay}
      <SiteHeader
        logo={{ light: site.logos.light, dark: site.logos.dark }}
        homeLabel={t.homeLabel}
        homeHref={site.localize(PAGE_PATHS.home)}
        navLabel={t.navLabel}
        links={[link('features', t.nav.features), link('home', t.nav.howItWorks, '#how-it-works'), link('privacy', t.nav.privacy), link('home', t.nav.faq, '#faq')]}
        language={{
          label: t.switchTo.label,
          ariaLabel: t.switchTo.ariaLabel,
          lang: other,
          href: site.alternates[other],
          onSelect: (event) => site.onLanguageSelect(other, event),
        }}
        signIn={{ label: t.signIn, href: site.webAppHref }}
        skipLabel={t.skip}
        openMenuLabel={t.openMenu}
        closeMenuLabel={t.closeMenu}
      />
      {banner}
      <main className="lp-main" id="content" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter
        logoOnBrand={site.logos.onBrand}
        homeLabel={t.homeLabel}
        homeHref={site.localize(PAGE_PATHS.home)}
        tagline={t.tagline}
        columns={[
          {
            title: t.footer.product,
            links: [link('home', t.footer.home), link('features', t.footer.features), { label: t.footer.openWebApp, href: site.webAppHref }],
          },
        ]}
        legal={{
          title: t.footer.legal,
          links: [link('privacy', t.footer.privacy), link('terms', t.footer.terms), link('delete-account', t.footer.deleteAccount)],
        }}
        cookiePreferencesLabel={t.footer.cookies}
        onCookiePreferences={site.onCookiePreferences}
        languageTitle={t.footer.language}
        languages={LOCALES.map((locale) => ({
          label: LANGUAGE_NAMES[locale],
          href: site.alternates[locale],
          lang: locale,
          current: locale === site.locale,
          onSelect: (event) => site.onLanguageSelect(locale, event),
        }))}
        legalLine={
          <>
            {t.footer.legalLine(year)} {t.footer.contact}:{' '}
            <a className="mfp-site-footer__link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </>
        }
      />
    </div>
  );
}
