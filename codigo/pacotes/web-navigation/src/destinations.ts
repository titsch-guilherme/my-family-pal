// Destinos da navegação principal (01-requisitos-funcionais/00-compartilhado, navegacao-principal, RF-APP-NAV-*).
// Um destino é uma área do app (Início, Alimentação, Saúde, Assistente, Família); um destino com partes distintas
// tem seções (Saúde → Treinos · Objetivos · Medidas). Aqui ficam só regras puras: ordem padrão e do membro
// (RN-APP-NAV-001/-013), barra com "Mais" (RN-APP-NAV-002), destino dono de um caminho e seções (RN-APP-NAV-008).

import type { ModuleId } from './modules.ts';
import type { NavAccent, NavIcon } from './nav-item.ts';
import { routes } from './routes.ts';

export type DestinationId = 'home' | 'nutrition' | 'health' | 'assistant' | 'family';

export interface DestinationSection {
  /** Chave de texto e de estado (ex.: `workouts`). */
  readonly id: string;
  readonly moduleId: ModuleId;
  /** Caminho relativo à base (`routes.*`). */
  readonly to: string;
}

export interface Destination {
  readonly id: DestinationId;
  readonly icon: NavIcon;
  readonly accent?: NavAccent;
  /** Primeiro segmento dos caminhos que pertencem ao destino (além dos das seções). */
  readonly mounts: readonly string[];
  /** Vazio: o destino é uma tela só. Com seções, o destino abre a rota da seção (RN-APP-NAV-010). */
  readonly sections: readonly DestinationSection[];
  /** Rota da tela raiz quando não há seções. */
  readonly root: string;
}

/** Ordem padrão (RN-APP-NAV-001). Módulo novo entra no fim, na ordem de lançamento. */
export const DESTINATIONS: readonly Destination[] = [
  { id: 'home', icon: 'home', mounts: ['home'], sections: [], root: routes.home.root() },
  {
    id: 'nutrition',
    // Talheres, como na TabBar aprovada.
    icon: 'menu',
    accent: 'alimentacao',
    mounts: [],
    // APP-P-03: Cardápio · Receitas · Alimentos, abrindo em Cardápio.
    sections: [
      { id: 'menu', moduleId: 'menu', to: routes.menu.root() },
      { id: 'recipes', moduleId: 'recipes', to: routes.recipes.root() },
      { id: 'foods', moduleId: 'foods', to: routes.foods.root() },
    ],
    root: routes.menu.root(),
  },
  {
    id: 'health',
    icon: 'workout',
    accent: 'saude',
    mounts: [],
    // Telas de Saúde do módulo 03: Treinos · Objetivos · Medidas, abrindo em Treinos.
    sections: [
      { id: 'workouts', moduleId: 'workouts', to: routes.workouts.root() },
      { id: 'goals', moduleId: 'goals', to: routes.goals.root() },
      { id: 'measurements', moduleId: 'goals', to: routes.measurements.root() },
    ],
    root: routes.workouts.root(),
  },
  { id: 'assistant', icon: 'assistant', accent: 'assistente', mounts: ['assistant'], sections: [], root: routes.assistant.root() },
  // O próprio perfil, a conta e as preferências (Personalizar navegação) ficam em Família (APP-P-06, APP-P-07).
  { id: 'family', icon: 'family', mounts: ['family', 'account', 'settings'], sections: [], root: routes.family.root() },
];

export const DEFAULT_ORDER: readonly DestinationId[] = DESTINATIONS.map((d) => d.id);

/** O Início fica fixo na primeira posição (APP-P-07). */
export const FIXED_FIRST: DestinationId = 'home';

/** A barra mostra no máximo cinco itens (RN-APP-NAV-002). */
export const MAX_BAR_ITEMS = 5;

const firstSegment = (path: string): string => path.replace(/^\/+/, '').split(/[/?#]/)[0] ?? '';

/** Destino dono de um caminho relativo à base; `null` fora da navegação (entrada, convite). */
export function destinationOf(path: string, destinations: readonly Destination[] = DESTINATIONS): Destination | null {
  const first = firstSegment(path);
  if (!first) return null;
  for (const d of destinations) {
    if (d.mounts.includes(first) || d.sections.some((s) => firstSegment(s.to) === first)) return d;
  }
  return null;
}

/** Seção de um destino que contém o caminho. */
export function sectionOf(destination: Destination, path: string): DestinationSection | null {
  const first = firstSegment(path);
  return destination.sections.find((s) => firstSegment(s.to) === first) ?? null;
}

/** Tela raiz de um destino ou de uma das suas seções (o voltar ali segue RN-APP-NAV-011). */
export function isDestinationRoot(path: string, destinations: readonly Destination[] = DESTINATIONS): boolean {
  const clean = `/${path.split(/[?#]/)[0]!.replace(/^\/+|\/+$/g, '')}`;
  return destinations.some((d) => d.root === clean || d.sections.some((s) => s.to === clean));
}

/**
 * Ordem do membro, válida contra os destinos lançados: tira ids desconhecidos ou repetidos, põe o Início em
 * primeiro e acrescenta no fim, na ordem padrão, os destinos que a ordem salva ainda não conhecia.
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

/** Move um destino uma posição (alternativa ao arrastar); o Início não sai do primeiro lugar. */
export function moveDestination(order: readonly DestinationId[], id: DestinationId, delta: -1 | 1): DestinationId[] {
  const next = [...order];
  const from = next.indexOf(id);
  const to = from + delta;
  if (from < 0 || id === FIXED_FIRST || to < 0 || to >= next.length || next[to] === FIXED_FIRST) return next;
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}

/** Leva um destino para uma posição (arrastar); o Início não sai do primeiro lugar. */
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
  /** Itens da barra e do rail (até cinco: com mais destinos, os quatro primeiros). */
  readonly bar: readonly T[];
  /** Destinos dentro de "Mais" (vazio: sem "Mais"). */
  readonly more: readonly T[];
  /** Gaveta (`large`/`xlarge`): todos, sem "Mais" (APP-P-08). */
  readonly drawer: readonly T[];
}

/** RN-APP-NAV-002: até cinco itens mostram todos; com mais, os quatro primeiros e "Mais". */
export function arrangeDestinations<T>(ordered: readonly T[], max: number = MAX_BAR_ITEMS): ArrangedNavigation<T> {
  if (ordered.length <= max) return { bar: ordered, more: [], drawer: ordered };
  return { bar: ordered.slice(0, max - 1), more: ordered.slice(max - 1), drawer: ordered };
}

/** RF-APP-NAV-010 C05: destino aberto pelo "Mais" marca o "Mais" como atual na barra (a gaveta não tem "Mais"). */
export function isCurrentInMore<T>(ordered: readonly T[], current: T | null | undefined, max: number = MAX_BAR_ITEMS): boolean {
  return current != null && arrangeDestinations(ordered, max).more.includes(current);
}
