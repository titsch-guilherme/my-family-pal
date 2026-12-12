// Selo de atenção num destino (RF-APP-NAV-006, RN-APP-NAV-007): o módulo dono publica quantos itens falharam e
// exigem ação (ex.: Família, convite que falhou) e o texto para o leitor de tela; o shell só desenha. Nunca leva
// conteúdo: o texto diz o que falhou, não de quem. `null` apaga o selo (resolvido).
// Vive aqui (e não no shell) porque os remotes publicam e o shell lê; `@mfp/web-navigation` é singleton no web-app.

import type { DestinationId } from './destinations.ts';

export interface DestinationBadge {
  readonly count: number;
  readonly label: string;
}

export type DestinationBadges = Readonly<Partial<Record<DestinationId, DestinationBadge>>>;

let badges: DestinationBadges = {};
const listeners = new Set<() => void>();

export function publishDestinationBadge(id: DestinationId, badge: DestinationBadge | null): void {
  const current = badges[id];
  const next = badge && badge.count > 0 ? badge : null;
  if (current?.count === next?.count && current?.label === next?.label) return;
  const { [id]: _drop, ...rest } = badges;
  badges = next ? { ...rest, [id]: next } : rest;
  for (const listener of listeners) listener();
}

export const getDestinationBadges = (): DestinationBadges => badges;

export function subscribeDestinationBadges(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
