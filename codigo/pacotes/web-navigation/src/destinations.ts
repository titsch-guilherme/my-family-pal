// Main navigation destinations (01-requisitos-funcionais/00-compartilhado, navegacao-principal, RF-APP-NAV-*).
// A destination is an area of the app (Home, Food, Health, Assistant, Family); a destination with distinct parts
// has sections (Health → Workouts · Goals · Measurements). Only pure rules live here: default and member order
// (RN-APP-NAV-001/-013), bar with "More" (RN-APP-NAV-002), destination owning a path, and sections (RN-APP-NAV-008).

import type { ModuleId } from './modules.ts';
import type { NavAccent, NavIcon } from './nav-item.ts';
import { routes } from './routes.ts';

export type DestinationId = 'home' | 'nutrition' | 'health' | 'assistant' | 'family' | 'tasks' | 'calendar';

export interface DestinationSection {
  /** Text and state key (e.g. `workouts`). */
  readonly id: string;
  readonly moduleId: ModuleId;
  /** Path relative to the base (`routes.*`). */
  readonly to: string;
}

export interface Destination {
  readonly id: DestinationId;
  readonly icon: NavIcon;
  readonly accent?: NavAccent;
  /** First segment of the paths that belong to the destination (besides those of the sections). */
  readonly mounts: readonly string[];
  /** Empty: the destination is a single screen. With sections, the destination opens the section route (RN-APP-NAV-010). */
  readonly sections: readonly DestinationSection[];
  /** Route of the root screen when there are no sections. */
  readonly root: string;
}

/** Default order (RN-APP-NAV-001). A new module goes at the end, in launch order. */
export const DESTINATIONS: readonly Destination[] = [
  { id: 'home', icon: 'home', mounts: ['home'], sections: [], root: routes.home.root() },
  {
    id: 'nutrition',
    // Cutlery, as in the approved TabBar.
    icon: 'menu',
    accent: 'alimentacao',
    mounts: [],
    // APP-P-03: Diary · Menu · Recipes · Foods, opening on Diary (ALI-P-35, DIV-014; Diary first by DEC-526, feedback ALI-03).
    sections: [
      { id: 'diary', moduleId: 'foods', to: routes.diary.root() },
      { id: 'menu', moduleId: 'menu', to: routes.menu.root() },
      { id: 'recipes', moduleId: 'recipes', to: routes.recipes.root() },
      { id: 'foods', moduleId: 'foods', to: routes.foods.root() },
    ],
    root: routes.diary.root(),
  },
  {
    id: 'health',
    icon: 'workout',
    accent: 'saude',
    mounts: [],
    // Health screens of module 03: Workouts · Goals · Measurements, opening on Workouts.
    sections: [
      { id: 'workouts', moduleId: 'workouts', to: routes.workouts.root() },
      { id: 'goals', moduleId: 'goals', to: routes.goals.root() },
      { id: 'measurements', moduleId: 'goals', to: routes.measurements.root() },
    ],
    root: routes.workouts.root(),
  },
  { id: 'assistant', icon: 'assistant', accent: 'assistente', mounts: ['assistant'], sections: [], root: routes.assistant.root() },
  // The user's own profile, the account and the preferences (Customize navigation) live in Family (APP-P-06, APP-P-07).
  { id: 'family', icon: 'family', mounts: ['family', 'account', 'settings'], sections: [], root: routes.family.root() },
  // Module 08 has two destinations (DEC-1243); the calendar comes with its screens.
  { id: 'tasks', icon: 'tasks', mounts: ['tasks'], sections: [], root: routes.tasks.root() },
  { id: 'calendar', icon: 'calendar', mounts: ['calendar'], sections: [], root: routes.calendar.root() },
];

export const DEFAULT_ORDER: readonly DestinationId[] = DESTINATIONS.map((d) => d.id);

/** Home stays fixed in the first position (APP-P-07). */
export const FIXED_FIRST: DestinationId = 'home';

/** The bar shows at most five items (RN-APP-NAV-002). */
export const MAX_BAR_ITEMS = 5;

const firstSegment = (path: string): string => path.replace(/^\/+/, '').split(/[/?#]/)[0] ?? '';

/** Destination owning a path relative to the base; `null` outside the navigation (entry, invite). */
export function destinationOf(path: string, destinations: readonly Destination[] = DESTINATIONS): Destination | null {
  const first = firstSegment(path);
  if (!first) return null;
  for (const d of destinations) {
    if (d.mounts.includes(first) || d.sections.some((s) => firstSegment(s.to) === first)) return d;
  }
  return null;
}

/**
 * Destination of the screen on show: the one it was opened from, when the address says so (`?from=tasks` in "Lembretes",
 * which the board and the calendar open), else the one that owns the path. So the item stays marked and its last place too.
 */
export function currentDestination(pathname: string, search: string, destinations: readonly Destination[] = DESTINATIONS): Destination | null {
  const from = new URLSearchParams(search).get('from');
  return destinations.find((d) => d.id === from) ?? destinationOf(pathname, destinations);
}

/** Section of a destination that contains the path. */
export function sectionOf(destination: Destination, path: string): DestinationSection | null {
  // The search of foods for a meal of the menu lives in the foods module, but the person is still in Cardápio (RF-ALI-CARDAPIO-021).
  const first = /^\/*foods\/for-menu(?:[/?#]|$)/.test(path) ? 'menu' : firstSegment(path);
  return destination.sections.find((s) => firstSegment(s.to) === first) ?? null;
}

/** Root screen of a destination or of one of its sections (back there follows RN-APP-NAV-011). */
export function isDestinationRoot(path: string, destinations: readonly Destination[] = DESTINATIONS): boolean {
  const clean = `/${path.split(/[?#]/)[0]!.replace(/^\/+|\/+$/g, '')}`;
  return destinations.some((d) => d.root === clean || d.sections.some((s) => s.to === clean));
}

/**
 * Member order, validated against the launched destinations: drops unknown or repeated ids, puts Home
 * first and appends at the end, in default order, the destinations the saved order did not know yet.
 */
export function normalizeOrder(saved: readonly string[] | null | undefined, available: readonly DestinationId[] = DEFAULT_ORDER): DestinationId[] {
  const known = new Set<string>(available);
  const seen = new Set<string>();
  const out: DestinationId[] = [];
  for (const id of saved ?? []) {
    if (known.has(id) && !seen.has(id) && id !== FIXED_FIRST) {
      seen.add(id);
      out.push(id as DestinationId);
    }
  }
  for (const id of available) if (!seen.has(id) && id !== FIXED_FIRST) out.push(id);
  return known.has(FIXED_FIRST) ? [FIXED_FIRST, ...out] : out;
}

export const isDefaultOrder = (order: readonly DestinationId[], available: readonly DestinationId[] = DEFAULT_ORDER): boolean =>
  normalizeOrder(order, available).join() === normalizeOrder(null, available).join();

/** Moves a destination one position (alternative to dragging); Home does not leave the first place. */
export function moveDestination(order: readonly DestinationId[], id: DestinationId, delta: -1 | 1): DestinationId[] {
  const next = [...order];
  const from = next.indexOf(id);
  const to = from + delta;
  if (from < 0 || id === FIXED_FIRST || to < 0 || to >= next.length || next[to] === FIXED_FIRST) return next;
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}

/** Moves a destination to a position (dragging); Home does not leave the first place. */
export function placeDestination(order: readonly DestinationId[], id: DestinationId, index: number): DestinationId[] {
  const from = order.indexOf(id);
  if (from < 0 || id === FIXED_FIRST) return [...order];
  const min = order[0] === FIXED_FIRST ? 1 : 0;
  const rest = order.filter((d) => d !== id);
  const at = Math.max(min, Math.min(index, rest.length));
  rest.splice(at, 0, id);
  return rest;
}

export interface ArrangedNavigation<T> {
  /** Items of the bar and of the rail (up to five: with more destinations, the first four). */
  readonly bar: readonly T[];
  /** Destinations inside "More" (empty: no "More"). */
  readonly more: readonly T[];
  /** Drawer (`large`/`xlarge`): all of them, without "Mais" (APP-P-08). */
  readonly drawer: readonly T[];
}

/** RN-APP-NAV-002: up to five items shows all; with more, the first four and "More". */
export function arrangeDestinations<T>(ordered: readonly T[], max: number = MAX_BAR_ITEMS): ArrangedNavigation<T> {
  if (ordered.length <= max) return { bar: ordered, more: [], drawer: ordered };
  return { bar: ordered.slice(0, max - 1), more: ordered.slice(max - 1), drawer: ordered };
}

/** RF-APP-NAV-010 C05: a destination opened from "More" marks "More" as current in the bar (the drawer has no "More"). */
export function isCurrentInMore<T>(ordered: readonly T[], current: T | null | undefined, max: number = MAX_BAR_ITEMS): boolean {
  return current != null && arrangeDestinations(ordered, max).more.includes(current);
}
