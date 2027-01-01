import type { ModuleId } from './modules.ts';

/** Module color used by the design system in navigation (`data-module` on `mfp-tab-bar`/`mfp-nav-rail`). */
export type NavAccent = 'alimentacao' | 'saude' | 'assistente';

/** Icons known to the shell (the shell draws; the module only picks the key). */
export type NavIcon = 'home' | 'family' | 'food' | 'recipe' | 'menu' | 'workout' | 'goal' | 'assistant' | 'account' | 'tasks' | 'calendar' | 'more';

export interface NavItem {
  readonly id: string;
  readonly moduleId: ModuleId;
  /** Label in pt-BR (i18n comes later). */
  readonly label: string;
  /** Path relative to the base, from `routes.*`. */
  readonly to: string;
  readonly icon: NavIcon;
  /** Order in the navigation (lowest first). */
  readonly order: number;
  /**
   * `primary`: one of the destinations of the bottom bar/rail (ADR-0028 limits it to 5).
   * `secondary`: only in the expanded rail (large+) and in menus.
   */
  readonly placement: 'primary' | 'secondary';
  readonly accent?: NavAccent;
}

export const MAX_PRIMARY_DESTINATIONS = 5;

/** Sorts and splits primary destinations (up to 5) from secondary ones. */
export function arrangeNavItems(items: readonly NavItem[]): { primary: NavItem[]; secondary: NavItem[] } {
  const sorted = [...items].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  const primary = sorted.filter((i) => i.placement === 'primary').slice(0, MAX_PRIMARY_DESTINATIONS);
  const secondary = sorted.filter((i) => !primary.includes(i));
  return { primary, secondary };
}
