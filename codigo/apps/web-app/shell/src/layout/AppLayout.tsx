// Casca adaptativa por classe de largura (ADR-0028, RF-APP-NAV-002): TabBar em compact, NavigationRail em
// medium/expanded e rail expandido (gaveta permanente) em large/xlarge. O CSS de referência (.mfp-shell em
// mfp-components.css) cuida da grade; aqui ficam as regras da navegação principal (00-compartilhado,
// navegacao-principal): destinos na ordem do membro com "Mais", destino atual, selo, onde a navegação aparece,
// último lugar de cada destino e tocar no destino atual.

import { AboveNavigationProvider, BrandLogo, ListItem, ListItemContent, ListItemIcon, listItemClass, NavigationRail, Sheet, TabBar, useKeyboardOpen, useWindowSizeClass, type NavDestination, type NavSection } from '@mfp/ui';
import { arrangeDestinations, currentDestination, isCurrentInMore, isDestinationRoot, routes, sectionOf, type Destination, type DestinationId } from '@mfp/web-navigation';
import { DestinationSectionsProvider, MainNavigationProvider, type DestinationSectionsValue, type MainNavigationValue } from '@mfp/web-navigation/react';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { destinationLabel, sectionLabel, sectionsLabel } from '../navigation/labels.ts';
import { useDestinationBadges, useNavigationOrder } from '../navigation/navigation-context.tsx';
import { NavGlyph } from './NavGlyph.tsx';
import { ModulesAboveNavigation, ModuleSessionEffects } from '../remotes/ModuleSessionEffects.tsx';
import { t } from '../texts.ts';

/**
 * Entry flows without app navigation (Login, Termos, Criar sua família, Aceitar convite): the person has no
 * family yet, so the destinations would lead nowhere (RN-APP-NAV-006 a). Each page lays itself out with `EntryScreen`.
 * "Trocar senha" uses the same layout, without navigation too (TrocarSenha prototype).
 */
const BARE_PREFIXES = ['/account/start', '/account/terms', '/account/change-password', '/family/create', '/invite/'];
export const isBarePath = (pathname: string): boolean => BARE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));

const MORE_ID = 'more';

/** The elements of the current screen that are scrolled: the content host and whatever scrolls inside it. */
const scrolled = (): HTMLElement[] => {
  const main = document.getElementById('conteudo');
  return main ? [main, ...main.querySelectorAll<HTMLElement>('*')].filter((el) => el.scrollTop > 0) : [];
};

/** Rola a tela atual até o topo (tocar no destino atual já na raiz, RN-APP-NAV-005). */
function scrollContentToTop() {
  for (const el of scrolled()) el.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Último lugar visitado em cada destino nesta aba (RN-APP-NAV-004: pilha, seção e rolagem ficam com o destino).
 * Entry flows (`isBarePath`) are never remembered: `/account/start` sits under the Family mount but only routes
 * the person onward, so remembering it sent every later tap on Family back to Home.
 */
function useDestinationMemory(current: Destination | null, pathname: string, search: string): Readonly<Partial<Record<DestinationId, string>>> {
  const memory = useRef<Partial<Record<DestinationId, string>>>({});
  // The places of the family that was left (a goal, a member) are not there any more (DIV-2772).
  useEffect(() => onFamilyForgotten(() => void (memory.current = {})), []);
  if (current && !isBarePath(pathname)) memory.current = { ...memory.current, [current.id]: `${pathname}${search}` };
  return memory.current;
}

/** How long a destination that is being resumed may take to draw before the scroll position is given up. */
const SCROLL_RESTORE_MS = 2000;

/** Where an element sits under the content host: the index of each child on the way down ("" is the host itself). */
function pathUnder(main: HTMLElement, el: Element): string | null {
  const steps: number[] = [];
  for (let node: Element = el; node !== main; ) {
    const parent: Element | null = node.parentElement;
    if (!parent) return null;
    steps.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return steps.join('.');
}

function elementAt(main: HTMLElement, path: string): HTMLElement | null {
  let node: Element | undefined = main;
  for (const step of path === '' ? [] : path.split('.')) node = node?.children[Number(step)];
  return node instanceof HTMLElement ? node : null;
}

/**
 * Scroll position of each destination in this tab (RN-APP-NAV-004): kept while the person scrolls and put back when
 * they come back to the destination at the place they left it. Going to another screen of the same destination is
 * ordinary navigation and starts at the top. Whatever scrolls inside the content host is remembered, by where it sits
 * in the screen: each screen scrolls its own element (a pane, a body, a column), and a list of class names missed some
 * (E2E journey of module 00 against dev, 2026-12-14: the wide Family layout scrolls `.mfp-family-wide__panes`).
 */
function useDestinationScroll(current: Destination | null, place: string): void {
  const saved = useRef<Partial<Record<DestinationId, { readonly place: string; readonly tops: Readonly<Record<string, number>> }>>>({});
  const now = useRef<{ readonly id: DestinationId; readonly place: string } | null>(null);
  now.current = current ? { id: current.id, place } : null;
  const id = current?.id;

  // Registered once (cr01 CMP-011): the handler reads the destination by ref and looks up the content host on each
  // event, so it keeps working when the host is drawn again (entry screens use their own `#conteudo`).
  useEffect(() => {
    const onScroll = (event: Event) => {
      const at = now.current;
      const main = document.getElementById('conteudo');
      const el = event.target instanceof Element ? event.target : null;
      const path = main && el && main.contains(el) ? pathUnder(main, el) : null;
      if (!at || !el || path === null) return;
      const before = saved.current[at.id];
      const tops = before?.place === at.place ? before.tops : {};
      saved.current = { ...saved.current, [at.id]: { place: at.place, tops: { ...tops, [path]: el.scrollTop } } };
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => document.removeEventListener('scroll', onScroll, { capture: true });
  }, []);

  useLayoutEffect(() => {
    const main = document.getElementById('conteudo');
    const target = id ? saved.current[id] : undefined;
    const wanted = Object.entries(target?.tops ?? {}).filter(([, top]) => top > 0);
    if (!main || !id || !target || target.place !== place || wanted.length === 0) return;
    const started = Date.now();
    let frame = 0;
    const restore = () => {
      let done = true;
      for (const [path, top] of wanted) {
        const el = elementAt(main, path);
        if (el && Math.abs(el.scrollTop - top) >= 2) el.scrollTop = top;
        if (!el || Math.abs(el.scrollTop - top) >= 2) done = false;
      }
      // The screen may still be loading: tries again until every position holds or the time is over.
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

  const current = currentDestination(pathname, location.search, destinations);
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
  const mainScreen = isDestinationRoot(pathname, destinations) && !keyboardOpen;
  const showTabBar = sizeClass === 'compact' && mainScreen;

  return (
    <div className="mfp-app mfp-shell">
      <ModuleSessionEffects />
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
            {/* The workout in progress stays in sight on the main screens only (RF-SAU-EXECUCAO-015 C02). */}
            <AboveNavigationProvider content={mainScreen ? <ModulesAboveNavigation /> : null}>
              <Outlet />
            </AboveNavigationProvider>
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
