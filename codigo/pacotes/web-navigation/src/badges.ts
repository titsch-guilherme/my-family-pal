// Attention badge on a destination (RF-APP-NAV-006, RN-APP-NAV-007): the owning module publishes how many items failed and
// need action (e.g. Family, an invite that failed) and the text for the screen reader; the shell only draws. Never carries
// content: the text says what failed, not whose. `null` clears the badge (resolved).
// Lives here (and not in the shell) because the remotes publish and the shell reads; `@mfp/web-navigation` is a singleton in the web-app.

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
