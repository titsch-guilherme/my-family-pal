// TopBar, TabBar, NavigationRail and ActionDock over the `mfp-*` classes
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md). Navigation items are rendered by the caller's
// router through `renderLink`, so the package does not depend on react-router.

import type React from 'react';
import { createContext, Fragment, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { useKeyboardOpen } from './keyboard.ts';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export interface TopBarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The screen's `<h1>`. */
  readonly title: ReactNode;
  readonly overline?: ReactNode;
  readonly subtitle?: ReactNode;
  /** Back button (an IconButton or a link with `mfp-icon-button`). */
  readonly navigation?: ReactNode;
  readonly actions?: ReactNode;
  readonly large?: boolean;
  readonly scrolled?: boolean;
}

export function TopBar({ title, overline, subtitle, navigation, actions, large, scrolled, className, ...rest }: TopBarProps) {
  return (
    <header className={cx('mfp-top-bar', large && 'mfp-top-bar--large', scrolled && 'mfp-top-bar--scrolled', className)} {...rest}>
      {navigation}
      <div className="mfp-top-bar__titles">
        {overline ? <p className="mfp-top-bar__overline">{overline}</p> : null}
        <h1 className="mfp-top-bar__title">{title}</h1>
        {subtitle ? <p className="mfp-top-bar__subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="mfp-top-bar__actions">{actions}</div> : null}
    </header>
  );
}

export type NavAccent = 'alimentacao' | 'saude' | 'assistente';

export interface NavBadge {
  /** Number shown on the icon (items to resolve). */
  readonly count: number;
  /** Text for screen readers, e.g. "1 convite falhou" (read after the label). */
  readonly label: string;
}

export interface NavDestination {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly accent?: NavAccent | undefined;
  /** Error badge: only for something that failed and needs action (TabBar, "Com selo"). */
  readonly badge?: NavBadge | undefined;
  /** Current destination (`aria-current="page"`); routers that set it themselves can leave it out. */
  readonly current?: boolean | undefined;
}

export interface NavLinkRenderProps {
  readonly className: string;
  readonly href: string;
  readonly 'data-module'?: NavAccent | undefined;
  readonly 'aria-current'?: 'page' | undefined;
  readonly children: ReactNode;
}

export type RenderNavLink = (destination: NavDestination, props: NavLinkRenderProps) => ReactNode;

/** Plain `<a>`; pass the router's link instead (NavLink sets `aria-current="page"`). */
const anchor: RenderNavLink = (destination, { href, children, ...props }) => (
  <a key={destination.id} href={href} {...props}>
    {children}
  </a>
);

const itemChildren = (destination: NavDestination, part: 'mfp-tab-bar' | 'mfp-nav-rail') => (
  <>
    <span className={`${part}__icon`}>
      {destination.icon}
      {destination.badge ? (
        <span className={`${part}__badge`} aria-hidden="true">
          {destination.badge.count}
        </span>
      ) : null}
    </span>
    <span>
      {destination.label}
      {destination.badge ? <span className="mfp-visually-hidden">, {destination.badge.label}</span> : null}
    </span>
  </>
);

const linkProps = (d: NavDestination, part: 'mfp-tab-bar' | 'mfp-nav-rail', extra?: string): NavLinkRenderProps => ({
  className: cx(`${part}__item`, extra),
  href: d.href,
  'data-module': d.accent,
  ...(d.current ? { 'aria-current': 'page' as const } : {}),
  children: itemChildren(d, part),
});

export interface TabBarProps {
  readonly destinations: ReadonlyArray<NavDestination>;
  readonly renderLink?: RenderNavLink;
  readonly label?: string;
  readonly className?: string;
}

/** Compact width (ADR-0028): up to five items (four destinations and "Mais" past five), written labels. */
export function TabBar({ destinations, renderLink = anchor, label = 'Navegação principal', className }: TabBarProps) {
  return (
    <nav className={cx('mfp-tab-bar', className)} aria-label={label}>
      {destinations.map((d) => renderLink(d, linkProps(d, 'mfp-tab-bar')))}
    </nav>
  );
}

export interface NavSection {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly current?: boolean | undefined;
}

export interface NavigationRailProps extends TabBarProps {
  /** Large/xlarge: permanent drawer with labels side by side. */
  readonly expanded?: boolean;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  /** Drawer only: sections of the current destination, listed under it (`adaptatividade.md` §3.1). */
  readonly sections?: ReadonlyArray<NavSection> | undefined;
  readonly renderSectionLink?: (section: NavSection, props: { readonly className: string; readonly href: string; readonly 'aria-current'?: 'page' | undefined; readonly children: ReactNode }) => ReactNode;
}

const sectionAnchor: NonNullable<NavigationRailProps['renderSectionLink']> = (section, { href, children, ...props }) => (
  <a key={section.id} href={href} {...props}>
    {children}
  </a>
);

/** Medium and wider: same order and label as the TabBar. */
export function NavigationRail({ destinations, renderLink = anchor, label = 'Navegação principal', expanded, header, footer, sections, renderSectionLink = sectionAnchor, className }: NavigationRailProps) {
  return (
    <nav className={cx('mfp-nav-rail', expanded && 'mfp-nav-rail--expanded', className)} aria-label={label}>
      {header ? <div className="mfp-nav-rail__header">{header}</div> : null}
      {destinations.map((d) => {
        const link = renderLink(d, linkProps(d, 'mfp-nav-rail'));
        // Every destination sits in a fragment of its own, with or without sections: the link keeps its place in
        // the tree when its destination opens, so it is not mounted again and keeps the keyboard focus.
        const open = expanded && d.current && sections?.length ? sections : [];
        return (
          <Fragment key={d.id}>
            {link}
            {open.map((s) =>
              renderSectionLink(s, {
                className: 'mfp-nav-rail__section',
                href: s.href,
                ...(s.current ? { 'aria-current': 'page' as const } : {}),
                children: s.label,
              }),
            )}
          </Fragment>
        );
      })}
      {footer ? <div className="mfp-nav-rail__footer">{footer}</div> : null}
    </nav>
  );
}

export interface SectionNavProps {
  /** Accessible name, e.g. "Seções de saúde". */
  readonly label: string;
  readonly sections: ReadonlyArray<NavSection>;
  readonly renderLink?: NavigationRailProps['renderSectionLink'];
  readonly inline?: boolean;
  readonly className?: string;
}

/**
 * SegmentedControl, navigation variant: sections of a destination at the top of its root screen
 * (`<nav>` + links with `aria-current="page"`, RN-APP-NAV-008).
 */
export function SectionNav({ label, sections, renderLink = sectionAnchor, inline, className }: SectionNavProps) {
  return (
    <nav className={cx('mfp-segmented', inline && 'mfp-segmented--inline', className)} aria-label={label}>
      {sections.map((s) =>
        renderLink(s, {
          className: 'mfp-segmented__item',
          href: s.href,
          ...(s.current ? { 'aria-current': 'page' as const } : {}),
          children: s.label,
        }),
      )}
    </nav>
  );
}

export interface ActionDockProps extends HTMLAttributes<HTMLDivElement> {
  /** Above a TabBar (compact). */
  readonly withTabBar?: boolean;
  /** Inside a positioned container instead of the screen flow. */
  readonly overlay?: boolean;
}

/**
 * Bottom band with the screen's main action; comes after the content in reading and focus order. With the on-screen
 * keyboard open it sits on the keyboard, and its buttons act on the first tap (RF-APP-TELA-001).
 */
export function ActionDock({ withTabBar, overlay, className, children, ...rest }: ActionDockProps) {
  useKeyboardOpen();
  const id = useId();
  const dock = useRef<HTMLDivElement>(null);
  const above = useContext(AboveNavigationContext);
  const claim = above?.claim;
  useLayoutEffect(() => (claim && !dock.current?.closest('[role="dialog"], [role="alertdialog"]') ? claim(id) : undefined), [claim, id]);
  return (
    <>
      {above?.owner === id ? above.content : null}
      <div ref={dock} className={cx('mfp-action-dock', withTabBar && 'mfp-action-dock--with-tabbar', overlay && 'mfp-action-dock--overlay', className)} {...rest}>
        {children}
      </div>
    </>
  );
}

interface AboveNavigation {
  readonly content: ReactNode;
  /** The ActionDock that draws the content above itself; null when the screen has none. */
  readonly owner: string | null;
  readonly claim: (dock: string) => () => void;
}
const AboveNavigationContext = createContext<AboveNavigation | null>(null);

/**
 * What the app keeps right above the main navigation, whatever screen is open (the SessionBar). With an ActionDock on
 * the screen it goes above it; otherwise it closes the content area, after `children`.
 */
export function AboveNavigationProvider({ content, children }: { readonly content: ReactNode; readonly children?: ReactNode }) {
  const [docks, setDocks] = useState<ReadonlyArray<string>>([]);
  const claim = useCallback((dock: string) => {
    setDocks((d) => [...d, dock]);
    return () => setDocks((d) => d.filter((x) => x !== dock));
  }, []);
  const owner = docks[0] ?? null;
  const value = useMemo(() => ({ content, owner, claim }), [content, owner, claim]);
  return (
    <AboveNavigationContext.Provider value={value}>
      {children}
      {owner ? null : content}
    </AboveNavigationContext.Provider>
  );
}

export interface SessionBarProps {
  /** Workout name ("Theo · Corpo todo A" for the session of another member). */
  readonly title: string;
  /** Time of workout, "Descanso 0:45" or "Pausado". */
  readonly time: string;
  readonly meta: string;
  /** "Continuar": only drawn, the whole card is the link. */
  readonly action: string;
  /** What the screen reader says for the card, with the time in minutes. */
  readonly label: string;
  readonly variant?: 'running' | 'rest' | 'paused';
  /** The caller's router draws the link. */
  readonly renderLink: (props: { readonly className: string; readonly 'aria-label': string; readonly children: ReactNode }) => ReactNode;
}

/** The workout in progress, above the main navigation (05-design/design-system/componentes/3-aprovado/SessionBar). */
export function SessionBar({ title, time, meta, action, label, variant = 'running', renderLink }: SessionBarProps) {
  return renderLink({
    className: cx('mfp-session-bar', variant !== 'running' && `mfp-session-bar--${variant}`),
    'aria-label': label,
    children: (
      <>
        <span className="mfp-session-bar__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={variant === 'paused' ? 'M9 6v12M15 6v12' : 'M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11'} />
          </svg>
        </span>
        <span className="mfp-session-bar__text">
          <span className="mfp-session-bar__title">{title}</span>
          <span className="mfp-session-bar__meta">
            <span className="mfp-session-bar__time">{time}</span> · {meta}
          </span>
        </span>
        <span className="mfp-button mfp-button--primary mfp-button--sm mfp-session-bar__action" aria-hidden="true">
          {action}
        </span>
      </>
    ),
  });
}

export interface ScreenProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The pane's TopBar: stays at the top while the body scrolls. */
  readonly topBar?: ReactNode;
  /** The pane's ActionDock: anchored to the bottom of the pane, never scrolls with the content. */
  readonly dock?: ReactNode;
  /** Form column (`size-form-max`, centered). */
  readonly form?: boolean;
  /** Detail screen opened on its own: centered 720 px column from medium up (bar and body together). */
  readonly centered?: boolean;
  /** Overlays (dialogs, sheets) that belong to the pane but live outside the scrolling body. */
  readonly overlays?: ReactNode;
  /** Space between the body's blocks: `space-3` (lists) by default, `space-4` on detail screens, `space-5` on forms. */
  readonly gap?: 3 | 4 | 5;
  /** Renders the body as this element (e.g. a `<form>` whose submit button sits in the dock). */
  readonly bodyAs?: 'div' | 'form';
  readonly bodyProps?: HTMLAttributes<HTMLElement> & { readonly onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void; readonly id?: string };
}

/**
 * One pane of an app screen, as the approved prototypes lay it out: TopBar fixed on top, body that scrolls
 * (`mfp-screen__body`: compact margin, space-3 between blocks) and ActionDock anchored at the bottom.
 */
export function Screen({ topBar, dock, form, centered, overlays, gap, bodyAs = 'div', bodyProps, className, children, ...rest }: ScreenProps) {
  const Body = bodyAs as 'div';
  return (
    <section className={cx('mfp-pane', centered && 'mfp-pane--centered', className)} {...rest}>
      {topBar}
      <Body {...(bodyProps as HTMLAttributes<HTMLDivElement>)} className={cx('mfp-screen__body', form && 'mfp-screen__body--form')} style={gap ? { gap: `var(--mfp-space-${gap})` } : undefined}>
        {children}
      </Body>
      {dock}
      {overlays}
    </section>
  );
}
