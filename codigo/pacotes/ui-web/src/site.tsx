// Public-site components (landing-page): SiteHeader, SiteFooter, Accordion, StoreBadge, ConsentBanner.
// Visual and accessibility contract: README of each component in 05-design/design-system/componentes/3-aprovado/.
// All texts come from the caller (the app owns the en-US and pt-BR translations); links are plain <a>
// so the pre-rendered pages work without hydration.

import { useId, useState, type MouseEvent, type ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const Icon = ({ path }: { readonly path: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

const GLOBE = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z';
const MENU = 'M4 7h16M4 12h16M4 17h16';
const CLOSE = 'M6 6l12 12M18 6 6 18';
const CHEVRON = 'm6 9 6 6 6-6';
const COOKIE = 'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5zM8.5 13.5h.01M12 16.5h.01M15.5 14h.01M9 9h.01';

export interface BrandLogoSources {
  /** Official horizontal logo for the light theme (`marca/logotipo/logotipo-horizontal.svg`). */
  readonly light: string;
  /** Official horizontal logo for the dark theme (`logotipo-horizontal-escuro.svg`). */
  readonly dark: string;
}

export interface SiteLink {
  readonly label: string;
  readonly href: string;
  readonly current?: boolean;
}

export interface LanguageSwitch {
  /** Name of the other language, written in that language ("English", "Português"). */
  readonly label: string;
  /** Same page in the other language (`/features/` <-> `/pt-br/features/`). */
  readonly href: string;
  /** BCP 47 tag of the target language (`en-US`, `pt-BR`). */
  readonly lang: string;
  /** Accessible name written in the target language. */
  readonly ariaLabel: string;
  /** Called on click (the app remembers the choice and keeps the anchor); may call `preventDefault`. */
  readonly onSelect?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface SiteHeaderProps {
  readonly logo: BrandLogoSources;
  /** Accessible name of the logo link ("My Family Pal, home"). */
  readonly homeLabel: string;
  readonly homeHref: string;
  readonly navLabel: string;
  readonly links: readonly SiteLink[];
  readonly language: LanguageSwitch;
  /** "Sign in" to the web-app (always shown, also in waitlist mode, for invited testers). */
  readonly signIn?: SiteLink;
  readonly skipLabel: string;
  readonly openMenuLabel: string;
  readonly closeMenuLabel: string;
}

const NavList = ({ links }: { readonly links: readonly SiteLink[] }) => (
  <ul className="mfp-site-header__list">
    {links.map((link) => (
      <li key={link.href}>
        <a className="mfp-site-header__link" href={link.href} aria-current={link.current ? 'page' : undefined}>
          {link.label}
        </a>
      </li>
    ))}
  </ul>
);

export function SiteHeader(props: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const { language } = props;
  return (
    <header className="mfp-site-header">
      <a className="mfp-site-header__skip" href="#content">
        {props.skipLabel}
      </a>
      <div className="mfp-site-header__inner">
        <a className="mfp-brand-logo mfp-site-header__brand" href={props.homeHref} aria-label={props.homeLabel}>
          <img className="mfp-brand-logo__light" src={props.logo.light} alt="" width="209" height="40" />
          <img className="mfp-brand-logo__dark" src={props.logo.dark} alt="" width="209" height="40" />
        </a>
        <nav className="mfp-site-header__nav" aria-label={props.navLabel}>
          <NavList links={props.links} />
        </nav>
        <div className="mfp-site-header__actions">
          <a
            className="mfp-site-header__link mfp-site-header__lang"
            href={language.href}
            hrefLang={language.lang}
            lang={language.lang}
            aria-label={language.ariaLabel}
            onClick={language.onSelect}
          >
            <Icon path={GLOBE} />
            {language.label}
          </a>
          {props.signIn ? (
            <a className="mfp-button mfp-button--secondary mfp-button--sm" href={props.signIn.href}>
              {props.signIn.label}
            </a>
          ) : null}
          <button
            type="button"
            className="mfp-icon-button mfp-site-header__menu"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? props.closeMenuLabel : props.openMenuLabel}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon path={open ? CLOSE : MENU} />
          </button>
        </div>
      </div>
      <div className="mfp-site-header__panel" id={panelId} hidden={!open}>
        <nav aria-label={props.navLabel}>
          <ul className="mfp-site-header__list">
            {props.links.map((link) => (
              <li key={link.href}>
                <a className="mfp-site-header__link" href={link.href} aria-current={link.current ? 'page' : undefined}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                className="mfp-site-header__link"
                href={language.href}
                hrefLang={language.lang}
                lang={language.lang}
                aria-label={language.ariaLabel}
                onClick={language.onSelect}
              >
                <Icon path={GLOBE} />
                {language.label}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export interface SiteFooterColumn {
  readonly title: string;
  readonly links: readonly SiteLink[];
}

export interface FooterLanguage {
  readonly label: string;
  readonly href: string;
  readonly lang: string;
  readonly current: boolean;
  readonly onSelect?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface SiteFooterProps {
  readonly logoOnBrand: string;
  readonly homeLabel: string;
  readonly homeHref: string;
  readonly tagline: string;
  readonly columns: readonly SiteFooterColumn[];
  /** Title of the legal column, which also holds the cookie preferences button. */
  readonly legal: SiteFooterColumn;
  readonly cookiePreferencesLabel: string;
  readonly onCookiePreferences: () => void;
  readonly languageTitle: string;
  readonly languages: readonly FooterLanguage[];
  readonly legalLine: ReactNode;
}

const FooterNav = ({ id, title, children }: { readonly id: string; readonly title: string; readonly children: ReactNode }) => (
  <nav aria-labelledby={id}>
    <p className="mfp-site-footer__title" id={id}>
      {title}
    </p>
    <ul className="mfp-site-footer__list">{children}</ul>
  </nav>
);

const FooterLink = ({ link }: { readonly link: SiteLink }) => (
  <li>
    <a className="mfp-site-footer__link" href={link.href} aria-current={link.current ? 'page' : undefined}>
      {link.label}
    </a>
  </li>
);

export function SiteFooter(props: SiteFooterProps) {
  const base = useId();
  return (
    <footer className="mfp-site-footer">
      <div className="mfp-site-footer__inner">
        <div>
          <a className="mfp-brand-logo mfp-site-footer__brand" href={props.homeHref} aria-label={props.homeLabel}>
            <img src={props.logoOnBrand} alt="" width="209" height="40" />
          </a>
          <p className="mfp-site-footer__tagline">{props.tagline}</p>
        </div>
        <div className="mfp-site-footer__cols">
          {props.columns.map((column, index) => (
            <FooterNav key={column.title} id={`${base}-c${index}`} title={column.title}>
              {column.links.map((link) => (
                <FooterLink key={link.href} link={link} />
              ))}
            </FooterNav>
          ))}
          <FooterNav id={`${base}-legal`} title={props.legal.title}>
            {props.legal.links.map((link) => (
              <FooterLink key={link.href} link={link} />
            ))}
            <li>
              <button type="button" className="mfp-site-footer__link" onClick={props.onCookiePreferences}>
                {props.cookiePreferencesLabel}
              </button>
            </li>
          </FooterNav>
          <FooterNav id={`${base}-lang`} title={props.languageTitle}>
            {props.languages.map((language) => (
              <li key={language.lang}>
                <a
                  className="mfp-site-footer__link"
                  href={language.href}
                  hrefLang={language.lang}
                  lang={language.lang}
                  aria-current={language.current ? 'true' : undefined}
                  onClick={language.onSelect}
                >
                  {language.label}
                </a>
              </li>
            ))}
          </FooterNav>
        </div>
        <p className="mfp-site-footer__legal">{props.legalLine}</p>
      </div>
    </footer>
  );
}

export interface AccordionItem {
  /** Anchor id; opening `#id` opens the item. */
  readonly id: string;
  readonly summary: string;
  readonly content: ReactNode;
}

export interface AccordionProps {
  readonly items: readonly AccordionItem[];
  /** Ids open at first render (e.g. the item targeted by the URL hash). */
  readonly openIds?: readonly string[];
  readonly className?: string;
}

/** Native `<details>`/`<summary>`: works without JavaScript; items are independent. */
export function Accordion({ items, openIds = [], className }: AccordionProps) {
  return (
    <div className={cx('mfp-accordion', className)}>
      {items.map((item) => (
        <details key={item.id} id={item.id} className="mfp-accordion__item" open={openIds.includes(item.id) || undefined}>
          <summary className="mfp-accordion__summary">
            <span>{item.summary}</span>
            <span className="mfp-accordion__icon">
              <Icon path={CHEVRON} />
            </span>
          </summary>
          <div className="mfp-accordion__panel">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export type Store = 'google-play' | 'app-store';

export interface StoreBadgeProps {
  readonly store: Store;
  readonly href: string;
  /** Full accessible name ("Get My Family Pal on Google Play"). */
  readonly ariaLabel: string;
  /** Small line ("Get it on" / "Download on the"). */
  readonly small: string;
}

const STORE_NAME: Readonly<Record<Store, string>> = { 'google-play': 'Google Play', 'app-store': 'App Store' };
const STORE_ICON: Readonly<Record<Store, string>> = {
  'google-play': 'M5 3l13 9-13 9V3Z',
  'app-store': 'M12 4c1.5-1 3-1 3-1s0 1.5-1 2.5S12 6.5 12 6.5 11 5 12 4Zm4.5 6c-1.3 0-2 .8-3.3.8S11 10 9.5 10C7.6 10 6 11.8 6 14.5 6 18 8.2 21 9.6 21c1 0 1.4-.6 2.6-.6s1.5.6 2.6.6c1.5 0 3.2-2.6 3.2-3.1-1.5-.7-2-2-2-3.3 0-1.2.7-2.3 1.8-2.9-.7-1-1.8-1.7-3.3-1.7Z',
};

/** Placeholder frame of the official store badge (the official art replaces it when the apps ship). */
export function StoreBadge({ store, href, ariaLabel, small }: StoreBadgeProps) {
  return (
    <a className="mfp-store-badge" href={href} aria-label={ariaLabel}>
      <span className="mfp-store-badge__icon" aria-hidden="true">
        <Icon path={STORE_ICON[store]} />
      </span>
      <span aria-hidden="true">
        <span className="mfp-store-badge__small">{small}</span>
        {STORE_NAME[store]}
      </span>
    </a>
  );
}

export const StoreBadges = ({ children }: { readonly children: ReactNode }) => <div className="mfp-store-badges">{children}</div>;

export interface ConsentBannerProps {
  readonly regionLabel: string;
  readonly title: string;
  readonly body: ReactNode;
  readonly acceptLabel: string;
  readonly rejectLabel: string;
  readonly preferencesLabel: string;
  readonly onAccept: () => void;
  readonly onReject: () => void;
  readonly onPreferences: () => void;
}

/**
 * Cookie consent notice (not modal: focus is never trapped). Accept and Reject have the same weight
 * and size; nothing is pre-selected (RF-LND-COOKIES-002).
 */
export function ConsentBanner(props: ConsentBannerProps) {
  return (
    <section className="mfp-banner mfp-banner--info mfp-consent-banner" role="region" aria-label={props.regionLabel}>
      <svg className="mfp-banner__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={COOKIE} />
      </svg>
      <div className="mfp-banner__content">
        <p className="mfp-banner__title">{props.title}</p>
        <div className="mfp-banner__body">{props.body}</div>
        <div className="mfp-banner__actions">
          <button type="button" className="mfp-button mfp-button--secondary mfp-button--sm" onClick={props.onReject}>
            {props.rejectLabel}
          </button>
          <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={props.onPreferences}>
            {props.preferencesLabel}
          </button>
          <button type="button" className="mfp-button mfp-button--secondary mfp-button--sm" onClick={props.onAccept}>
            {props.acceptLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
