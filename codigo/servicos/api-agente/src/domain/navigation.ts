/**
 * What "Personalizar navegação" offers (RN-APP-NAV-001, RN-INI-ATALHO-001), without what prod hides: the
 * destinations `tasks` and `calendar` come in when prod shows them (DIV-1266). A test compares it with the web-app.
 */
export const DESTINATIONS = {
  home: [],
  nutrition: ['nutrition/diary', 'nutrition/menu', 'nutrition/recipes', 'nutrition/foods'],
  health: ['health/workouts', 'health/goals', 'health/measurements'],
  assistant: [],
  family: [],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export type DestinationId = keyof typeof DESTINATIONS;
type SectionId = (typeof DESTINATIONS)[DestinationId][number];
export type ShortcutId = Exclude<DestinationId, 'home' | 'nutrition' | 'health'> | SectionId;

/** Home is always the first (RN-APP-NAV-013). */
const HOME = 'home';
export const MAX_SHORTCUTS = 4;
/** With more destinations than these, the bar shows the first four and "Mais" (RN-APP-NAV-002). */
const MAX_IN_BAR = 5;

const DEFAULT_ORDER = (Object.keys(DESTINATIONS) as DestinationId[]).filter((id) => id !== HOME);
const optionsOf = (id: DestinationId): readonly ShortcutId[] => (DESTINATIONS[id].length > 0 ? DESTINATIONS[id] : [id as ShortcutId]);
export const SHORTCUTS: readonly ShortcutId[] = DEFAULT_ORDER.flatMap(optionsOf);

const isDestination = (id: string): id is DestinationId => Object.hasOwn(DESTINATIONS, id);

/** The asked ones first, and the others after them, as they were. */
const withFirst = <T extends string>(asked: readonly T[], current: readonly T[]): T[] => [...new Set([...asked, ...current])];

/** As the command keeps it: without Home. An id this version does not know stays, for the app that does. */
export const orderAfter = (saved: readonly string[] | null | undefined, asked: readonly string[] = []): string[] =>
  withFirst(asked, withFirst(saved ?? [], DEFAULT_ORDER)).filter((id) => id !== HOME);

/** As the person sees it. */
export const shownOrder = (order: readonly string[]): DestinationId[] => [HOME, ...order.filter(isDestination)];

/** The shortcuts on the Home now: the chosen ones or, without a choice, the destinations in "Mais" (RN-INI-ATALHO-003). */
export const shownShortcuts = (saved: readonly string[] | null | undefined, order: readonly string[]): ShortcutId[] => {
  if (saved) return SHORTCUTS.filter((id) => saved.includes(id)).toSorted((one, other) => saved.indexOf(one) - saved.indexOf(other));
  const all = shownOrder(order);
  return all.length > MAX_IN_BAR ? all.slice(MAX_IN_BAR - 1).flatMap((id) => optionsOf(id).slice(0, 1)).slice(0, MAX_SHORTCUTS) : [];
};

export interface ShortcutChange {
  readonly add?: readonly ShortcutId[];
  readonly remove?: readonly ShortcutId[];
  readonly first?: readonly ShortcutId[];
}

/** It can have more than `MAX_SHORTCUTS`: who chooses the one that leaves is the person. */
export const shortcutsAfter = (current: readonly ShortcutId[], { add = [], remove = [], first = [] }: ShortcutChange): ShortcutId[] => {
  const kept = [...new Set([...current.filter((id) => !remove.includes(id)), ...add])];
  return withFirst(first.filter((id) => kept.includes(id)), kept);
};
