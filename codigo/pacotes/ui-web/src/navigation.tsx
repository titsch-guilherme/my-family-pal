// TopBar, TabBar, NavigationRail and ActionDock over the `mfp-*` classes
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md). Navigation items are rendered by the caller's
// router through `renderLink`, so the package does not depend on react-router.

import type { HTMLAttributes, ReactNode } from 'react';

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

export interface NavDestination {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly accent?: NavAccent | undefined;
  /** Error badge (e.g. "1 convite falhou"); read by screen readers, the dot is decorative. */
  readonly badge?: string | undefined;
}

export interface NavLinkRenderProps {
  readonly className: string;
  readonly href: string;
  readonly 'data-module'?: NavAccent | undefined;
  readonly children: ReactNode;
}

export type RenderNavLink = (destination: NavDestination, props: NavLinkRenderProps) => ReactNode;

/** Plain `<a>`; pass the router's link instead (NavLink sets `aria-current="page"`). */
const anchor: RenderNavLink = (destination, { href, children, ...props }) => (
  <a key={destination.id} href={href} {...props}>
    {children}
  </a>
);

const itemChildren = (destination: NavDestination, iconClass: string) => (
  <>
    <span className={iconClass}>{destination.icon}</span>
    <span>{destination.label}</span>
    {destination.badge ? (
      <>
        <span className="mfp-tab-bar__badge" aria-hidden="true" />
        <span className="mfp-visually-hidden">, {destination.badge}</span>
      </>
    ) : null}
  </>
);

export interface TabBarProps {
  readonly destinations: ReadonlyArray<NavDestination>;
  readonly renderLink?: RenderNavLink;
  readonly label?: string;
  readonly className?: string;
}

/** Compact width (ADR-0028): up to five destinations, written labels. */
export function TabBar({ destinations, renderLink = anchor, label = 'Navegação principal', className }: TabBarProps) {
  return (
    <nav className={cx('mfp-tab-bar', className)} aria-label={label}>
      {destinations.map((d) =>
        renderLink(d, { className: 'mfp-tab-bar__item', href: d.href, 'data-module': d.accent, children: itemChildren(d, 'mfp-tab-bar__icon') }),
      )}
    </nav>
  );
}

export interface NavigationRailProps extends TabBarProps {
  /** Large/xlarge: permanent drawer with labels side by side. */
  readonly expanded?: boolean;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
}

/** Medium and wider: same order and label as the TabBar. */
export function NavigationRail({ destinations, renderLink = anchor, label = 'Navegação principal', expanded, header, footer, className }: NavigationRailProps) {
  return (
    <nav className={cx('mfp-nav-rail', expanded && 'mfp-nav-rail--expanded', className)} aria-label={label}>
      {header ? <div className="mfp-nav-rail__header">{header}</div> : null}
      {destinations.map((d) =>
        renderLink(d, { className: 'mfp-nav-rail__item', href: d.href, 'data-module': d.accent, children: itemChildren(d, 'mfp-nav-rail__icon') }),
      )}
      {footer ? <div className="mfp-nav-rail__footer">{footer}</div> : null}
    </nav>
  );
}

export interface ActionDockProps extends HTMLAttributes<HTMLDivElement> {
  /** Above a TabBar (compact). */
  readonly withTabBar?: boolean;
  /** Inside a positioned container instead of the screen flow. */
  readonly overlay?: boolean;
}

/** Bottom band with the screen's main action; comes after the content in reading and focus order. */
export function ActionDock({ withTabBar, overlay, className, children, ...rest }: ActionDockProps) {
  return (
    <div className={cx('mfp-action-dock', withTabBar && 'mfp-action-dock--with-tabbar', overlay && 'mfp-action-dock--overlay', className)} {...rest}>
      {children}
    </div>
  );
}
