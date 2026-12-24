import { describe, expect, it } from 'vitest';
import TABLE from './casos-da-decisao.json' with { type: 'json' };
import { allPages, mergeSeen, pendingPages, seenAfterLeaving, TOUR, type Seen, type TourDefinition, type TourPage } from '../src/index.ts';

const EVERYTHING = ['home', 'nutrition', 'health', 'tasks', 'assistant', 'family'];

/** The artifact with the revisions of a case: every revision after the first brings one news entry. */
const tourAt = (revisions: Readonly<Record<string, number>> = {}): TourDefinition => ({
  ...TOUR,
  pages: TOUR.pages.map((page) => {
    const revision = revisions[page.id] ?? page.revision;
    const news = Array.from({ length: revision - 1 }, (_, i) => ({ revision: i + 2, titleKey: `t${i + 2}`, bodyKey: `b${i + 2}` }));
    return { ...page, revision, news };
  }),
});
const label = (item: TourPage): string =>
  item.kind === 'news' ? `news:${item.page.id}:${item.news.map((n) => n.revision).join()}` : item.kind === 'module' && item.isNew ? `new:${item.page.id}` : item.page.id;
const pages = (tour: TourDefinition, seen: Seen, launched: readonly string[] = EVERYTHING) => pendingPages(tour, launched, seen);

interface Case {
  readonly rf?: string;
  readonly caso?: string;
  readonly regra?: string;
  readonly nome: string;
  readonly disponiveis?: readonly string[];
  readonly revisoes?: Readonly<Record<string, number>>;
  readonly registro: Seen;
  readonly paginas: readonly string[];
}

// RFs of the cases of the table: RF-ONB-MODULOS-001, RF-ONB-NOVIDADE-001, RF-ONB-NOVIDADE-002, RF-ONB-NOVIDADE-003,
// RF-ONB-REGISTRO-002, RF-ONB-REGISTRO-003.
describe('what is still to be seen, same table on the three platforms (ADR-0091 item 5)', () => {
  for (const c of TABLE.casos as unknown as readonly Case[]) {
    it(`[${c.rf ?? c.regra}] ${c.caso ? `${c.caso} ` : ''}${c.nome}`, () => {
      expect(pages(tourAt(c.revisoes), c.registro, c.disponiveis).map(label)).toEqual(c.paginas);
    });
  }
});

describe('what is recorded', () => {
  it('[RF-ONB-REGISTRO-001] C01 ver até o fim grava todos, e nada mais aparece', () => {
    const shown = pages(TOUR, {});
    const seen = shown.reduce<Seen>((record, page) => mergeSeen(record, seenAfterLeaving(shown, [page])), {});
    expect(seen).toEqual({ family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 });
    expect(pages(TOUR, seen)).toEqual([]);
  });

  it('[RF-ONB-REGISTRO-003] C01 fechar no meio grava os que passaram e continua no primeiro que faltou', () => {
    const shown = pages(TOUR, {});
    const seen = seenAfterLeaving(shown, shown.slice(0, 3));
    expect(seen).toEqual({ family: 1, nutrition: 1, health: 0, 'tasks-calendar': 0, assistant: 0 });
    expect(pages(TOUR, seen).map(label)).toEqual(['health', 'tasks-calendar', 'assistant']);
  });

  it('[RF-ONB-REGISTRO-003] C02 sair das boas-vindas não grava nada', () => {
    const shown = pages(TOUR, {});
    expect(seenAfterLeaving(shown, shown.slice(0, 1))).toEqual({});
  });

  it('[RF-ONB-MODULOS-003] C02 pular na segunda página marca todos, e a apresentação não volta', () => {
    const shown = pages(TOUR, {});
    const seen = seenAfterLeaving(shown, shown.slice(1));
    expect(pages(TOUR, seen)).toEqual([]);
  });

  it('[RF-ONB-NOVIDADE-003] C02 as novidades que não couberam também ficam vistas', () => {
    const tour = tourAt({ health: 6 });
    const before: Seen = { family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 };
    const shown = pages(tour, before);
    const seen = mergeSeen(before, seenAfterLeaving(shown, shown));
    expect(seen['health']).toBe(6);
    expect(pages(tour, seen)).toEqual([]);
  });

  it('[RF-ONB-MODULOS-006] C02 rever até o fim marca a novidade como vista', () => {
    const tour = tourAt({ nutrition: 2 });
    const before: Seen = { family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 };
    const shown = allPages(tour, EVERYTHING);
    expect(shown.map(label)).toEqual(['welcome', 'family', 'nutrition', 'health', 'tasks-calendar', 'assistant']);
    expect(pages(tour, mergeSeen(before, seenAfterLeaving(shown, shown)))).toEqual([]);
  });

  it('leaving a new module half way keeps it new, and a revision never goes down (RN-ONB-REGISTRO-007)', () => {
    const seen: Seen = { family: 1, nutrition: 1, health: 1 };
    const shown = pages(TOUR, seen);
    expect(seenAfterLeaving(shown, shown.slice(0, 1))).toEqual({ 'tasks-calendar': 1 });
    expect(mergeSeen({ nutrition: 3, garden: 2 }, { nutrition: 1 })).toEqual({ nutrition: 3, garden: 2 });
  });
});

describe('artifact', () => {
  it('every revision after the first has its news, and ids are unique', () => {
    expect(new Set(TOUR.pages.map((p) => p.id)).size).toBe(TOUR.pages.length);
    for (const page of TOUR.pages) expect(page.news.map((n) => n.revision).sort((a, b) => a - b)).toEqual(Array.from({ length: page.revision - 1 }, (_, i) => i + 2));
  });
});
