// Home shortcuts (07-inicio, atalhos, RF-INI-ATALHO-*). A shortcut points to a destination (`assistant`) or to a section
// of a destination (`nutrition/recipes`, `health/measurements`) and opens it as the navigation would (RN-INI-ATALHO-001).
// Pure rules only: options, default shortcuts and what survives when a destination is gone.

import { arrangeDestinations, FIXED_FIRST, MAX_BAR_ITEMS, type Destination, type DestinationId } from './destinations.ts';

/** At most four shortcuts on the Home (RN-INI-ATALHO-001). */
export const MAX_HOME_SHORTCUTS = 4;

export interface ShortcutOption {
  /** `destination` or `destination/section`. */
  readonly id: string;
  readonly destination: DestinationId;
  readonly section: string | null;
  /** Route relative to the base path. */
  readonly to: string;
}

/**
 * What can be a shortcut, grouped by destination in member order: each section of a destination with sections, the
 * destination itself otherwise. Home is never a shortcut (it is where they show).
 */
export function shortcutOptions(destinations: readonly Destination[]): ShortcutOption[] {
  return destinations
    .filter((d) => d.id !== FIXED_FIRST)
    .flatMap((d): ShortcutOption[] =>
      d.sections.length
        ? d.sections.map((s) => ({ id: `${d.id}/${s.id}`, destination: d.id, section: s.id, to: s.to }))
        : [{ id: d.id, destination: d.id, section: null, to: d.root }],
    );
}

/**
 * Shortcuts to show (RN-INI-ATALHO-003, -004): `null` (never chosen) gives the destinations in "More", up to four, in
 * member order; with five destinations or fewer there is no default. A chosen list keeps its order and drops what
 * no longer exists, without warning.
 */
export function resolveShortcuts(saved: readonly string[] | null | undefined, ordered: readonly Destination[], max: number = MAX_BAR_ITEMS): ShortcutOption[] {
  const options = shortcutOptions(ordered);
  if (saved == null) {
    const more = new Set(arrangeDestinations(ordered, max).more.map((d) => d.id));
    return ordered
      .filter((d) => more.has(d.id))
      .map((d): ShortcutOption => ({ id: d.id, destination: d.id, section: null, to: d.sections[0]?.to ?? d.root }))
      .slice(0, MAX_HOME_SHORTCUTS);
  }
  const byId = new Map(options.map((o) => [o.id, o]));
  const seen = new Set<string>();
  const out: ShortcutOption[] = [];
  for (const id of saved) {
    const option = byId.get(id);
    if (option && !seen.has(id)) {
      seen.add(id);
      out.push(option);
    }
  }
  return out.slice(0, MAX_HOME_SHORTCUTS);
}

/** Toggles a shortcut in the chosen list; a fifth one is refused (the screen disables it, RF-INI-ATALHO-002). */
export function toggleShortcut(current: readonly string[], id: string): string[] {
  if (current.includes(id)) return current.filter((x) => x !== id);
  return current.length >= MAX_HOME_SHORTCUTS ? [...current] : [...current, id];
}
