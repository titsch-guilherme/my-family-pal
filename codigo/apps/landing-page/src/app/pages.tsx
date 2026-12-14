// Every pre-rendered page, once per language (RF-LND-IDIOMA-001/-004): en-US without a prefix, pt-BR under
// `/pt-br/` with the same English slugs. Reserved addresses (`/invite/`) have no language version.

import { LOCALE_PREFIX, SITE_LOCALES, localizePath, type SiteLocale } from '@mfp/web-navigation';
import type { ComponentType } from 'react';
import { InvitePage } from '../modules/invite-fallback/index.ts';
import { DeleteAccountPage, FeaturesPage, HomePage, NotFoundPage, PAGE_META, PAGE_PATHS, PrivacyPage, SITE_NAME, TermsPage, type PageId } from '../modules/marketing/index.ts';
import { WaitlistConfirmPage, WaitlistLeavePage } from './waitlist-pages.tsx';

export type AppPageId = PageId | 'invite';

export interface PageDefinition {
  readonly id: AppPageId;
  readonly locale: SiteLocale;
  /** React Router pattern. */
  readonly route: string;
  /** Pre-rendered file (`<prerender>index.html`); `null` = the language's `404.html`. */
  readonly prerender: string | null;
  /** Location used by the static render. */
  readonly staticLocation: string;
  readonly title: string;
  readonly description: string;
  /** Out of the sitemap and `noindex` (no content of their own, or personal links). */
  readonly noindex?: boolean;
  /** A personal link from an email (token in the fragment): never redirected by the saved language. */
  readonly personalLink?: boolean;
  /** Same page in each language (hreflang); `null` on reserved addresses and on the 404. */
  readonly alternates: Readonly<Record<SiteLocale, string>> | null;
  /** Path sent to analytics: never a token (`/invite/:token`). */
  readonly analyticsPath: string;
  readonly Component: ComponentType;
}

const COMPONENTS: Readonly<Record<Exclude<PageId, 'not-found'>, ComponentType>> = {
  home: HomePage,
  features: FeaturesPage,
  privacy: PrivacyPage,
  terms: TermsPage,
  'delete-account': DeleteAccountPage,
  'waitlist-confirm': WaitlistConfirmPage,
  'waitlist-leave': WaitlistLeavePage,
};

/** Personal links from the emails: never indexed (RN-LND-ESPERA-005). */
const NOINDEX: ReadonlySet<PageId> = new Set<PageId>(['waitlist-confirm', 'waitlist-leave']);

const alternatesOf = (path: string) => Object.fromEntries(SITE_LOCALES.map((locale) => [locale, localizePath(path, locale)])) as Record<SiteLocale, string>;

function localizedPages(locale: SiteLocale): PageDefinition[] {
  const meta = PAGE_META[locale];
  const pages = (Object.keys(COMPONENTS) as Exclude<PageId, 'not-found'>[]).map((id): PageDefinition => {
    const path = localizePath(PAGE_PATHS[id], locale);
    return {
      id,
      locale,
      route: path,
      prerender: path,
      staticLocation: path,
      title: meta[id].title,
      description: meta[id].description,
      ...(NOINDEX.has(id) ? { noindex: true, personalLink: true } : {}),
      alternates: alternatesOf(PAGE_PATHS[id]),
      analyticsPath: path,
      Component: COMPONENTS[id],
    };
  });
  const prefix = LOCALE_PREFIX[locale];
  pages.push({
    id: 'not-found',
    locale,
    route: prefix ? `${prefix}/*` : '*',
    prerender: null,
    staticLocation: `${prefix}/404`,
    title: meta['not-found'].title,
    description: meta['not-found'].description,
    noindex: true,
    alternates: null,
    analyticsPath: `${prefix}/404`,
    Component: NotFoundPage,
  });
  return pages;
}

export const PAGES: readonly PageDefinition[] = [
  ...localizedPages('en-US'),
  ...localizedPages('pt-BR'),
  {
    // One shell for any token (ADR-0023): CloudFront rewrites /invite/<token> to /invite/index.html.
    // Pre-rendered in en-US; the page switches to the visitor's language on the client (no language version).
    id: 'invite',
    locale: 'en-US',
    route: '/invite/:token?',
    prerender: '/invite/',
    staticLocation: '/invite/',
    title: `Invite | ${SITE_NAME}`,
    description: 'You were invited to join a family on My Family Pal.',
    noindex: true,
    alternates: null,
    analyticsPath: '/invite/:token',
    Component: InvitePage,
  },
];

/** File of each pre-rendered 404: `404.html` (en-US) and `pt-br/404.html`. */
export const notFoundFile = (locale: SiteLocale) => `${LOCALE_PREFIX[locale].replace(/^\//, '')}${LOCALE_PREFIX[locale] ? '/' : ''}404.html`;
