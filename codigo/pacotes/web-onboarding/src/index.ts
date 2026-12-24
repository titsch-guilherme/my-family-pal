import PAGES from '../../../../01-requisitos-funcionais/_artefatos/apresentacoes/apresentacoes.json' with { type: 'json' };
import type { TourDefinition } from './tour.ts';

/** Pages, order and revisions, straight from the approved artifact ART-APRESENTACOES (ADR-0091 item 1). */
export const TOUR: TourDefinition = PAGES;

export { browserSeenStore, createSeenStore, SEEN_KEY, type SeenStorage, type SeenStore } from './seen-store.ts';
export { allPages, mergeSeen, pendingPages, seenAfterLeaving, type NewsEntry, type PageDefinition, type Seen, type TourDefinition, type TourPage } from './tour.ts';
export { nextOpening, type Opening, type OpeningSituation } from './opening.ts';
