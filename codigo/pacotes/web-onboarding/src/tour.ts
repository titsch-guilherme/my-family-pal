// What the module tour shows on this device (01-requisitos-funcionais/09-onboarding, ADR-0091 item 5). Pure rules: the
// pages, the destinations launched here and the record go in, the pages to show come out. Android and iPhone follow the
// same table of cases (tests/casos-da-decisao.json).

export interface NewsEntry {
  readonly revision: number;
  readonly titleKey: string;
  readonly bodyKey: string;
}

/** A page of the artifact `apresentacoes.json`. `destination: null` is the welcome page, which is not a module. */
export interface PageDefinition {
  readonly id: string;
  readonly destination: string | null;
  readonly revision: number;
  readonly scene: string;
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly news: readonly NewsEntry[];
}

export interface TourDefinition {
  readonly maxNewsPerPage: number;
  readonly pages: readonly PageDefinition[];
}

/**
 * Highest revision seen of each module (RN-ONB-REGISTRO-001). A module with 0 was part of the first tour and the person
 * left before its page: it is still to be seen, and it is not "new" (RN-ONB-REGISTRO-006).
 */
export type Seen = Readonly<Record<string, number>>;

export type TourPage =
  | { readonly kind: 'welcome'; readonly page: PageDefinition }
  | { readonly kind: 'module'; readonly page: PageDefinition; readonly isNew: boolean }
  | { readonly kind: 'news'; readonly page: PageDefinition; readonly news: readonly NewsEntry[] };

const revisionSeen = (seen: Seen, id: string): number => seen[id] ?? 0;
const isModule = (page: PageDefinition): boolean => page.destination !== null;

/** Modules the person can use here, in the order of the artifact (RN-ONB-MODULOS-003, -004). */
const availableModules = (tour: TourDefinition, launched: readonly string[]): readonly PageDefinition[] =>
  tour.pages.filter((page) => page.destination !== null && launched.includes(page.destination));

const welcomePages = (tour: TourDefinition): readonly TourPage[] => tour.pages.filter((page) => !isModule(page)).map((page) => ({ kind: 'welcome', page }));

/** The pages still to be seen on this device; empty: nothing opens. */
export function pendingPages(tour: TourDefinition, launched: readonly string[], seen: Seen): readonly TourPage[] {
  const modules = availableModules(tour, launched);
  const started = Object.values(seen).some((revision) => revision > 0);
  const firstTourOpen = modules.some((page) => seen[page.id] === 0);
  const pending = modules.flatMap((page): TourPage[] => {
    const revision = revisionSeen(seen, page.id);
    if (revision === 0) return [{ kind: 'module', page, isNew: started && !firstTourOpen }];
    // RN-ONB-NOVIDADE-004: the most recent first, at most three; the ones that do not fit are recorded all the same.
    const news = page.news
      .filter((entry) => entry.revision > revision && entry.revision <= page.revision)
      .sort((a, b) => b.revision - a.revision)
      .slice(0, tour.maxNewsPerPage);
    return news.length ? [{ kind: 'news', page, news }] : [];
  });
  return pending.length && !started ? [...welcomePages(tour), ...pending] : pending;
}

/** The whole tour, whatever the record says (RN-ONB-MODULOS-009, "Conhecer o app"). */
export const allPages = (tour: TourDefinition, launched: readonly string[]): readonly TourPage[] => [
  ...welcomePages(tour),
  ...availableModules(tour, launched).map((page): TourPage => ({ kind: 'module', page, isNew: false })),
];

/** Joins two records and never lowers a revision (RN-ONB-REGISTRO-007); a module this version does not know stays. */
export function mergeSeen(current: Seen, change: Seen): Seen {
  const merged: Record<string, number> = { ...current };
  for (const [id, revision] of Object.entries(change)) merged[id] = Math.max(revision, merged[id] ?? 0);
  return merged;
}

/**
 * What to record when the person leaves `left` (RN-ONB-REGISTRO-002): the pages left are seen at their current revision.
 * In the first tour the pages still ahead go in with 0, so an interrupted tour is told apart from a new module.
 */
export function seenAfterLeaving(shown: readonly TourPage[], left: readonly TourPage[]): Seen {
  const seen: Record<string, number> = {};
  for (const item of left) if (item.kind !== 'welcome') seen[item.page.id] = item.page.revision;
  if (Object.keys(seen).length === 0) return seen;
  for (const item of shown) if (item.kind === 'module' && !item.isNew) seen[item.page.id] ??= 0;
  return seen;
}
