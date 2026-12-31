// Domain module contract for React apps with React Router.
// In the web-app it is the contract of each remote (Module Federation, `./Module`); in the web-admin-app it can be
// used to compose internal modules statically, with the same shape.

import { createContext, useContext, useLayoutEffect, useRef, type ComponentType, type ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation, useRoutes, type RouteObject } from 'react-router';
import type { DestinationId } from '../destinations.ts';
import type { NavItem } from '../nav-item.ts';
import type { ShortcutOption } from '../shortcuts.ts';
import { MODULE_MOUNTS, type ModuleId } from '../modules.ts';
import { routes } from '../routes.ts';

export { useAskedMember, type AskedMemberOptions, type FamilyRead } from './asked-member.ts';

/**
 * What a domain module hands to the app that hosts it.
 *
 * `routes`: one top-level route per mount declared in `MODULE_MOUNTS[id]`, in the format
 * `{ path: '<mount>', element?: <layout with <Outlet/>>, children: RouteObject[] }`.
 * The children use paths relative to the mount (`index`, `members/:memberId`...).
 */
export interface FeatureModule<TId extends string = ModuleId> {
  readonly id: TId;
  /** Readable title (pt-BR) for shell messages (e.g. "Família indisponível"). */
  readonly title: string;
  readonly routes: readonly RouteObject[];
  readonly navItems: readonly NavItem[];
  /**
   * Optional: drawn once by the host while there is a session, whatever screen is open, and draws nothing. For work
   * that must not wait for the person to open the module, such as publishing a destination badge (RF-APP-NAV-006,
   * RN-APP-NAV-007; CMP-007 of cr01). It brings its own providers.
   */
  readonly sessionEffects?: ReactNode;
  /**
   * Optional: drawn by the host right above the main navigation, in the root screens of the destinations, while there
   * is a session (RF-SAU-EXECUCAO-015: the workout in progress). It draws nothing when there is nothing to show, and
   * brings its own providers.
   */
  readonly aboveNavigation?: ReactNode;
  /** Optional: a full screen the shell opens over the Home (the module tour, RN-ONB-MODULOS-001). */
  readonly homeOverlay?: ComponentType<HomeOverlayProps>;
}

export interface HomeOverlayProps {
  /** Destinations launched in this environment (RN-ONB-MODULOS-003). */
  readonly launched: readonly string[];
  /** The person finished or skipped: the host does not open it again in this page load. */
  readonly onClose: () => void;
}

export class FeatureModuleContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FeatureModuleContractError';
  }
}

/**
 * Validates at runtime what came from a remote (the shell does not trust the type: the remote may have been
 * published from another version). Throws `FeatureModuleContractError` with the reason.
 */
export function assertFeatureModule<TId extends string = ModuleId>(
  value: unknown,
  expected: { readonly id: TId; readonly mounts?: readonly string[] },
): FeatureModule<TId> {
  const mounts = expected.mounts ?? (MODULE_MOUNTS as Record<string, readonly string[] | undefined>)[expected.id] ?? [];
  if (typeof value !== 'object' || value === null) throw new FeatureModuleContractError('module is not an object');
  const mod = value as Partial<FeatureModule<string>>;
  if (mod.id !== expected.id) throw new FeatureModuleContractError(`id "${String(mod.id)}" ≠ "${expected.id}"`);
  if (typeof mod.title !== 'string') throw new FeatureModuleContractError('title ausente');
  if (!Array.isArray(mod.routes) || !Array.isArray(mod.navItems)) {
    throw new FeatureModuleContractError('routes/navItems devem ser listas');
  }
  for (const route of mod.routes as RouteObject[]) {
    if (typeof route.path !== 'string' || !mounts.includes(route.path)) {
      throw new FeatureModuleContractError(`top-level route "${String(route.path)}" is not a mount of ${expected.id}`);
    }
  }
  for (const item of mod.navItems) {
    if (item.moduleId !== expected.id) throw new FeatureModuleContractError(`navItem ${item.id} from another module`);
  }
  return value as FeatureModule<TId>;
}

/** Renders the routes of ONE mount of the module. Must sit under a `<mount>/*` route. */
export function FeatureModuleRoutes(props: { readonly module: FeatureModule<string>; readonly mount: string }) {
  const top = props.module.routes.find((r) => r.path === props.mount);
  const element = useRoutes(top ? [{ element: top.element ?? <Outlet />, children: top.children ?? [] }] : []);
  return element;
}

/** `<mount>/*` routes of an already loaded module (static use: standalone remote, web-admin-app). */
export function featureModuleRouteObjects(module: FeatureModule<string>): RouteObject[] {
  return module.routes.map((top) => ({
    path: `${top.path ?? ''}/*`,
    element: <FeatureModuleRoutes module={module} mount={top.path ?? ''} />,
  }));
}

/** Minimal routing to run a module on its own (standalone remote on the dev server). */
export function StandaloneModuleRoutes(props: { readonly module: FeatureModule<string> }) {
  const first = props.module.navItems[0]?.to ?? `/${props.module.routes[0]?.path ?? ''}`;
  return useRoutes([...featureModuleRouteObjects(props.module), { path: '*', element: <Navigate to={first} replace /> }]);
}

// ---------------------------------------------------------------- Destination sections (RN-APP-NAV-008)

/** Sections of the current destination, as the shell knows them (labels in the UI language, routes and the current one). */
export interface DestinationSectionsValue {
  /** Accessible name of the selector (e.g. "Seções de saúde"). */
  readonly label: string;
  readonly sections: ReadonlyArray<{ readonly id: string; readonly label: string; readonly to: string; readonly current: boolean }>;
}

const DestinationSectionsContext = createContext<DestinationSectionsValue | null>(null);

/** Provided by the shell around the module routes. */
export function DestinationSectionsProvider(props: { readonly value: DestinationSectionsValue | null; readonly children?: ReactNode }) {
  return <DestinationSectionsContext.Provider value={props.value}>{props.children}</DestinationSectionsContext.Provider>;
}

/**
 * Sections of the destination the screen is in, for the selector at the top of the root screen (Health: Workouts · Goals · Measurements).
 * `null` outside a destination with sections or without the shell (standalone remote).
 */
export function useDestinationSections(): DestinationSectionsValue | null {
  return useContext(DestinationSectionsContext);
}

/**
 * Section selector at the top of the root screen (SegmentedControl, navigation variant: `<nav>` + links with
 * `aria-current="page"`). Each section change is a navigation, so it goes into history and the browser back
 * returns to the previous section (RN-APP-NAV-008). Nothing shows outside a destination with sections.
 */
export function DestinationSectionNav(props: { readonly className?: string }) {
  const value = useDestinationSections();
  const track = useRef<HTMLElement>(null);
  const current = value?.sections.find((s) => s.current)?.id;
  // Where the sections do not fit, the track scrolls: the current one starts in view (RNF-USAB-005).
  useLayoutEffect(() => {
    const nav = track.current;
    const item = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !item) return;
    const [box, at] = [nav.getBoundingClientRect(), item.getBoundingClientRect()];
    // Only as much as it takes, with the 4 px of the track around it.
    const [before, after] = [at.left - box.left - 4, at.right - box.right + 4];
    if (after > 0) nav.scrollLeft += after;
    else if (before < 0) nav.scrollLeft += before;
  }, [current]);
  if (!value) return null;
  return (
    <nav ref={track} className={props.className ? `mfp-segmented ${props.className}` : 'mfp-segmented'} aria-label={value.label}>
      {value.sections.map((s) => (
        <Link key={s.id} to={s.to} className="mfp-segmented__item" aria-current={s.current ? 'page' : undefined}>
          {s.label}
        </Link>
      ))}
    </nav>
  );
}

/** What the shell tells the modules about the member's navigation (the Home draws shortcuts and steps from it). */
export interface MainNavigationValue {
  /** Destinations launched in this environment, in member order (RN-APP-NAV-002, RN-INI-RESUMO-006). */
  readonly launched: readonly DestinationId[];
  /**
   * Sections launched here (`nutrition/menu`, `health/workouts`). A module hidden in the environment (`hiddenModules`,
   * DEC-330) takes its section out; `undefined` = every section of the launched destinations.
   */
  readonly sections?: readonly string[];
  /** Home shortcuts to show (RN-INI-ATALHO-001, -003, -004). */
  readonly shortcuts: readonly ShortcutOption[];
}

const MainNavigationContext = createContext<MainNavigationValue | null>(null);

/** Provided by the shell around the module routes. */
export function MainNavigationProvider(props: { readonly value: MainNavigationValue | null; readonly children?: ReactNode }) {
  return <MainNavigationContext.Provider value={props.value}>{props.children}</MainNavigationContext.Provider>;
}

/** `null` without the shell (standalone remote). */
export function useMainNavigation(): MainNavigationValue | null {
  return useContext(MainNavigationContext);
}

/**
 * Opens the family's shopping list from the top of a food section, and tells it where to go back to
 * (RF-ALI-COMPRAS-008, RN-ALI-COMPRAS-017). Nothing shows where the menu, which has the list, is not launched.
 */
export function ShoppingListLink(props: { readonly label: string; readonly className?: string; readonly children: ReactNode }) {
  const { pathname, search } = useLocation();
  const sections = useMainNavigation()?.sections;
  if (sections && !sections.includes('nutrition/menu')) return null;
  return (
    <Link to={routes.menu.shopping()} state={{ shoppingFrom: `${pathname}${search}` }} className={props.className} aria-label={props.label}>
      {props.children}
    </Link>
  );
}

/** Where "Voltar" of the shopping list goes: the section it was opened from, or the menu when opened by its address. */
export function useShoppingListBack(): string {
  const from = (useLocation().state as { shoppingFrom?: unknown } | null)?.shoppingFrom;
  return typeof from === 'string' ? from : routes.menu.root();
}
