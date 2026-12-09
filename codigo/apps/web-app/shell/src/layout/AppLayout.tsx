// Casca adaptativa por classe de largura (ADR-0028): TabBar em compact, NavigationRail em
// medium/expanded e rail expandido (gaveta permanente) em large/xlarge. O CSS de referência
// (.mfp-shell em mfp-components.css) cuida da grade; aqui escolhemos o componente de navegação.

import { useWindowSizeClass } from '@mfp/ui';
import { arrangeNavItems, type NavItem, tr } from '@mfp/web-navigation';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useRemoteStates } from '../remotes/remote-context.tsx';
import { NavGlyph } from './NavGlyph.tsx';

export function useNavItems(): { primary: NavItem[]; secondary: NavItem[] } {
  const states = useRemoteStates();
  const items = Object.values(states).flatMap((s) => (s.status === 'ready' ? s.module.navItems : []));
  return arrangeNavItems(items);
}

/**
 * Entry flows without app navigation (Login, Termos, Criar sua família, Aceitar convite): the person has no
 * family yet, so the destinations would lead nowhere. Content column limited to the form width.
 */
const BARE_PREFIXES = ['/account/start', '/account/terms', '/family/create', '/invite/'];
export const isBarePath = (pathname: string): boolean => BARE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));

export function AppLayout() {
  const { pathname } = useLocation();
  const sizeClass = useWindowSizeClass();
  const { primary, secondary } = useNavItems();
  const expanded = sizeClass === 'large' || sizeClass === 'xlarge';

  if (isBarePath(pathname)) {
    return (
      <div className="mfp-app">
        <main className="mfp-screen" id="conteudo">
          <div className="mfp-screen__body mfp-screen__body--form">
            <Outlet />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="mfp-app mfp-shell">
      {sizeClass === 'compact' ? null : (
        <nav className={expanded ? 'mfp-nav-rail mfp-nav-rail--expanded' : 'mfp-nav-rail'} aria-label={tr('Navegação principal', 'Main navigation')}>
          {(expanded ? [...primary, ...secondary] : primary).map((item) => (
            <NavLink key={item.id} to={item.to} className="mfp-nav-rail__item" data-module={item.accent}>
              <span className="mfp-nav-rail__icon">
                <NavGlyph icon={item.icon} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <main className="mfp-screen" id="conteudo">
        <div className="mfp-screen__body">
          <Outlet />
        </div>
      </main>
      {sizeClass === 'compact' ? (
        <nav className="mfp-tab-bar" aria-label={tr('Navegação principal', 'Main navigation')}>
          {primary.map((item) => (
            <NavLink key={item.id} to={item.to} className="mfp-tab-bar__item" data-module={item.accent}>
              <span className="mfp-tab-bar__icon">
                <NavGlyph icon={item.icon} />
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
