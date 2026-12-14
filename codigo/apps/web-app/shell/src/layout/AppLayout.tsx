// Casca adaptativa por classe de largura (ADR-0028, RF-APP-NAV-002): TabBar em compact, NavigationRail em
// medium/expanded e rail expandido (gaveta permanente) em large/xlarge. O CSS de referência (.mfp-shell em
// mfp-components.css) cuida da grade; aqui ficam as regras da navegação principal (00-compartilhado,
// navegacao-principal): destinos na ordem do membro com "Mais", destino atual, selo, onde a navegação aparece,
// último lugar de cada destino e tocar no destino atual.

import { BrandLogo, ListItem, ListItemContent, ListItemIcon, listItemClass, NavigationRail, Sheet, TabBar, useWindowSizeClass, type NavDestination, type NavSection } from '@mfp/ui';
import { arrangeDestinations, destinationOf, isCurrentInMore, isDestinationRoot, routes, sectionOf, type Destination, type DestinationId } from '@mfp/web-navigation';
import { DestinationSectionsProvider, MainNavigationProvider, type DestinationSectionsValue, type MainNavigationValue } from '@mfp/web-navigation/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { destinationLabel, sectionLabel, sectionsLabel } from '../navigation/labels.ts';
import { useDestinationBadges, useNavigationOrder } from '../navigation/navigation-context.tsx';
import { useKeyboardOpen } from '../navigation/use-keyboard-open.ts';
import { NavGlyph } from './NavGlyph.tsx';
import { t } from '../texts.ts';

/**
 * Entry flows without app navigation (Login, Termos, Criar sua família, Aceitar convite): the person has no
 * family yet, so the destinations would lead nowhere (RN-APP-NAV-006 a). Each page lays itself out with `EntryScreen`.
 */
const BARE_PREFIXES = ['/account/start', '/account/terms', '/family/create', '/invite/'];
export const isBarePath = (pathname: string): boolean => BARE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));

const MORE_ID = 'more';

/** The elements of the current screen that scroll: the content host and the bodies and panes inside it. */
const scrollers = (): HTMLElement[] => {
  const main = document.getElementById('conteudo');
  return main ? [main, ...main.querySelectorAll<HTMLElement>('.mfp-screen__body, .mfp-pane')] : [];
};

/** Rola a tela atual até o topo (tocar no destino atual já na raiz, RN-APP-NAV-005). */
function scrollContentToTop() {
  for (const el of scrollers()) {
    if (el.scrollTop > 0) el.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * Último lugar visitado em cada destino nesta aba (RN-APP-NAV-004: pilha, seção e rolagem ficam com o destino).
 * Entry flows (`isBarePath`) are never remembered: `/account/start` sits under the Family mount but only routes
 * the person onward, so remembering it sent every later tap on Family back to Home.
 */
function useDestinationMemory(current: Destination | null, pathname: string, search: string): Readonly<Partial<Record<DestinationId, string>>> {
  const memory = useRef<Partial<Record<DestinationId, string>>>({});
  if (current && !isBarePath(pathname)) memory.current = { ...memory.current, [current.id]: `${pathname}${search}` };
  return memory.current;
}

/** How long a destination that is being resumed may take to draw before the scroll position is given up. */
const SCROLL_RESTORE_MS = 2000;

/**
 * Scroll position of each destination in this tab (RN-APP-NAV-004): kept while the person scrolls and put back when
 * they come back to the destination at the place they left it. Going to another screen of the same destination is
 * ordinary navigation and starts at the top.
 */
function useDestinationScroll(current: Destination | null, place: string): void {
  const saved = useRef<Partial<Record<DestinationId, { readonly place: string; readonly tops: readonly number[] }>>>({});
  const now = useRef<{ readonly id: DestinationId; readonly place: string } | null>(null);
  now.current = current ? { id: current.id, place } : null;
  const id = current?.id;

  useEffect(() => {
    const main = document.getElementById('conteudo');
    if (!main) return;
    const onScroll = () => {
      const at = now.current;
      if (at) saved.current = { ...saved.current, [at.id]: { place: at.place, tops: scrollers().map((el) => el.scrollTop) } };
    };
    main.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => main.removeEventListener('scroll', onScroll, { capture: true });
  });

  useLayoutEffect(() => {
    const target = id ? saved.current[id] : undefined;
    if (!id || !target || target.place !== place || !target.tops.some((top) => top > 0)) return;
    const started = Date.now();
    let frame = 0;
    const restore = () => {
      const list = scrollers();
      target.tops.forEach((top, i) => {
        const el = list[i];
        if (el && top > 0 && el.scrollTop !== top) el.scrollTop = top;
      });
      // The screen may still be loading: tries again until every position holds or the time is over.
      const done = target.tops.every((top, i) => top === 0 || Math.abs((list[i]?.scrollTop ?? 0) - top) < 2);
      if (!done && Date.now() - started < SCROLL_RESTORE_MS) frame = requestAnimationFrame(restore);
    };
    restore();
    return () => cancelAnimationFrame(frame);
    // Only when the destination changes: `place` is read as it is at that moment.
  }, [id]);
}

export function AppLayout() {
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const sizeClass = useWindowSizeClass();
  const keyboardOpen = useKeyboardOpen();
  const { destinations, shortcuts } = useNavigationOrder();
  const badges = useDestinationBadges();
  const [moreOpen, setMoreOpen] = useState(false);

  const current = destinationOf(pathname, destinations);
  const currentSection = current ? sectionOf(current, pathname) : null;
  const memory = useDestinationMemory(current, pathname, location.search);
  useDestinationScroll(isBarePath(pathname) ? null : current, `${pathname}${location.search}`);
  const { bar, more } = arrangeDestinations(destinations);
  const drawer = sizeClass === 'large' || sizeClass === 'xlarge';
  const shown = drawer ? destinations : bar;
  const currentInMore = !drawer && isCurrentInMore(destinations.map((d) => d.id), current?.id);

  useEffect(() => setMoreOpen(false), [pathname]);

  const mainNavigation = useMemo<MainNavigationValue>(() => ({ launched: destinations.map((d) => d.id), sections: destinations.flatMap((d) => d.sections.map((s) => `${d.id}/${s.id}`)), shortcuts }), [destinations, shortcuts]);

  // RN-APP-NAV-008: the member chosen in one section follows the person to the other sections of the destination.
  const chosenMember = new URLSearchParams(location.search).get('member');
  const sectionsValue = useMemo<DestinationSectionsValue | null>(
    () =>
      current && current.sections.length > 1
        ? {
            label: sectionsLabel(current.id),
            sections: current.sections.map((s) => ({
              id: s.id,
              label: sectionLabel(s.id),
              to: chosenMember ? `${s.to}?member=${encodeURIComponent(chosenMember)}` : s.to,
              current: s.id === currentSection?.id,
            })),
          }
        : null,
    [current, currentSection, chosenMember],
  );

  if (isBarePath(pathname)) {
    return (
      <main className="mfp-app mfp-entry-host" id="conteudo">
        <Outlet />
      </main>
    );
  }

  /** Raiz do destino: a da seção em que está (ou a primeira), RN-APP-NAV-005. */
  const rootOf = (d: Destination): string => (d.id === current?.id && currentSection ? currentSection.to : d.root);
  const hrefOf = (d: Destination): string => (d.id === current?.id ? rootOf(d) : (memory[d.id] ?? d.root));

  const onDestinationClick = (d: Destination) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (d.id !== current?.id) return;
    // Destino atual: volta à raiz; já na raiz, rola até o topo.
    if (isDestinationRoot(pathname, destinations)) {
      event.preventDefault();
      scrollContentToTop();
    }
  };

  const toNav = (d: Destination): NavDestination => {
    const badge = badges[d.id];
    return {
      id: d.id,
      label: destinationLabel(d.id),
      href: hrefOf(d),
      icon: <NavGlyph icon={d.icon} />,
      accent: d.accent,
      badge,
      current: d.id === current?.id,
    };
  };

  const moreBadgeCount = more.reduce((sum, d) => sum + (badges[d.id]?.count ?? 0), 0);
  const items: NavDestination[] = [
    ...shown.map(toNav),
    ...(!drawer && more.length
      ? [
          {
            id: MORE_ID,
            label: t.nav.more,
            href: '#',
            icon: <NavGlyph icon="more" />,
            current: currentInMore,
            badge: moreBadgeCount ? { count: moreBadgeCount, label: more.flatMap((d) => (badges[d.id] ? [badges[d.id]!.label] : [])).join(', ') } : undefined,
          },
        ]
      : []),
  ];

  const renderLink = (item: NavDestination, { children, href, ...props }: { readonly className: string; readonly href: string; readonly children: React.ReactNode; readonly 'data-module'?: string | undefined; readonly 'aria-current'?: 'page' | undefined }) => {
    if (item.id === MORE_ID) {
      return (
        <button key={item.id} type="button" {...props} aria-haspopup="dialog" aria-expanded={moreOpen} onClick={() => setMoreOpen(true)}>
          {children}
        </button>
      );
    }
    const d = destinations.find((x) => x.id === item.id)!;
    return (
      <Link key={item.id} to={href} {...props} onClick={onDestinationClick(d)}>
        {children}
      </Link>
    );
  };

  const drawerSections: NavSection[] | undefined =
    drawer && sectionsValue ? sectionsValue.sections.map((s) => ({ id: s.id, label: s.label, href: s.to, current: s.current })) : undefined;
  const renderSectionLink = (section: NavSection, { href, children, ...props }: { readonly className: string; readonly href: string; readonly children: React.ReactNode; readonly 'aria-current'?: 'page' | undefined }) => (
    <Link key={section.id} to={href} {...props}>
      {children}
    </Link>
  );

  // RN-APP-NAV-006: a barra só nas telas raiz (telas internas ocupam a altura toda e mostram "Voltar") e some com
  // o teclado aberto; o rail e a gaveta ficam em todas as telas do app.
  const showTabBar = sizeClass === 'compact' && isDestinationRoot(pathname, destinations) && !keyboardOpen;

  return (
    <div className="mfp-app mfp-shell">
      {sizeClass === 'compact' ? null : (
        <NavigationRail
          destinations={items}
          expanded={drawer}
          // The drawer opens with the brand (symbol on the brand tile + name), as the module prototypes draw it.
          header={drawer ? <BrandLogo /> : undefined}
          label={t.shell.mainNavigation}
          renderLink={renderLink}
          sections={drawerSections}
          renderSectionLink={renderSectionLink}
        />
      )}
      <main className="mfp-screen" id="conteudo">
        <DestinationSectionsProvider value={sectionsValue}>
          <MainNavigationProvider value={mainNavigation}>
            <Outlet />
          </MainNavigationProvider>
        </DestinationSectionsProvider>
      </main>
      {showTabBar ? <TabBar destinations={items} label={t.shell.mainNavigation} renderLink={renderLink} /> : null}
      <Sheet open={moreOpen} title={t.nav.more} onClose={() => setMoreOpen(false)} closeLabel={t.common.close}>
        <ul className="mfp-list" role="list">
          {more.map((d) => (
            <li key={d.id}>
              <NavLink to={hrefOf(d)} className={listItemClass(false, undefined, d.id === current?.id)} aria-current={d.id === current?.id ? 'page' : undefined}>
                <ListItemContent
                  leading={
                    <ListItemIcon module={d.accent}>
                      <NavGlyph icon={d.icon} />
                    </ListItemIcon>
                  }
                  title={destinationLabel(d.id)}
                  meta={badges[d.id]?.label}
                  chevron
                />
              </NavLink>
            </li>
          ))}
          <li>
            <ListItem
              as="button"
              title={t.navigation.customize}
              chevron
              onClick={() => {
                setMoreOpen(false);
                void navigate(routes.navigation.customize());
              }}
            />
          </li>
        </ul>
      </Sheet>
    </div>
  );
}
