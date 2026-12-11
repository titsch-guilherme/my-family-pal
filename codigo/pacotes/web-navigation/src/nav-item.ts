import type { ModuleId } from './modules.ts';

/** Cor de módulo usada pelo design system em navegação (`data-module` em `mfp-tab-bar`/`mfp-nav-rail`). */
export type NavAccent = 'alimentacao' | 'saude' | 'assistente';

/** Ícones conhecidos pelo shell (o shell desenha; o módulo só escolhe a chave). */
export type NavIcon = 'home' | 'family' | 'food' | 'recipe' | 'menu' | 'workout' | 'goal' | 'assistant' | 'account' | 'more';

export interface NavItem {
  readonly id: string;
  readonly moduleId: ModuleId;
  /** Rótulo em pt-BR (i18n fica para depois). */
  readonly label: string;
  /** Caminho relativo à base, vindo de `routes.*`. */
  readonly to: string;
  readonly icon: NavIcon;
  /** Ordem na navegação (menor primeiro). */
  readonly order: number;
  /**
   * `primary`: um dos destinos da barra inferior/rail (ADR-0028 limita a 5).
   * `secondary`: só no rail expandido (large+) e em menus.
   */
  readonly placement: 'primary' | 'secondary';
  readonly accent?: NavAccent;
}

export const MAX_PRIMARY_DESTINATIONS = 5;

/** Ordena e separa destinos primários (até 5) dos secundários. */
export function arrangeNavItems(items: readonly NavItem[]): { primary: NavItem[]; secondary: NavItem[] } {
  const sorted = [...items].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  const primary = sorted.filter((i) => i.placement === 'primary').slice(0, MAX_PRIMARY_DESTINATIONS);
  const secondary = sorted.filter((i) => !primary.includes(i));
  return { primary, secondary };
}
