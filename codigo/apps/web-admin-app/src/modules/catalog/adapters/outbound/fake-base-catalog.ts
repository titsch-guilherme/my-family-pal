import {
  CatalogRefusal,
  MACROS,
  type BaseCatalog,
  type CatalogItem,
  type FieldChange,
  type FoodState,
  type HistoryEntry,
  type ItemSummary,
  type Macro,
  type Macros,
} from '../../domain/base-catalog.ts';
import type { FoodSuggestion, SuggestionQueue } from '../../domain/food-suggestions.ts';

interface FakeItem extends CatalogItem {
  readonly category: string;
  readonly history: readonly HistoryEntry[];
}

const DECEMBER = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes);
const values = (kcal: number, proteinG: number, carbsG: number, fatG: number): Macros => ({ kcal, proteinG, carbsG, fatG });
const loaded: HistoryEntry = { version: 1, at: DECEMBER(1, 9), by: 'system', channel: 'system', batchId: null, reason: null, changes: [] };
const item = (id: string, name: string, over: Partial<FakeItem>): FakeItem => ({
  id, name, brand: null, barcode: null, origin: 'usda', status: 'active', verified: false, version: 1, updatedAt: loaded.at, state: 'solid',
  values: values(0, 0, 0, 0), measures: [], category: 'grains-and-cereals', history: [loaded], ...over,
});
const byCaio = (version: number, at: Date, change: FieldChange, over: Partial<HistoryEntry>): HistoryEntry => ({
  version, at, by: 'Caio', channel: 'web', batchId: null, reason: null, changes: [change], ...over,
});
const SPOON = { kind: 'custom', name: 'colher de servir', baseAmount: 45 };

/** Items of the approved prototypes: synthetic data. */
const ITEMS: readonly FakeItem[] = [
  item('ali_00231', 'Arroz branco cozido', {
    verified: true,
    version: 4,
    updatedAt: DECEMBER(10, 15),
    values: values(128, 2.5, 28.1, 0.3),
    measures: [{ kind: SPOON.kind, name: SPOON.name, amount: SPOON.baseAmount }],
    history: [
      byCaio(4, DECEMBER(10, 15), { field: 'verified', before: false, after: true }, { channel: 'api', batchId: 'L-0042', reason: 'Conferência dos cereais' }),
      byCaio(3, DECEMBER(10, 14, 20), { field: 'measures', before: [], after: [SPOON] }, { reason: 'Medida que faltava' }),
      loaded,
    ],
  }),
  item('ali_00232', 'Arroz integral cozido', { values: values(124, 2.6, 25.8, 1) }),
  item('ali_03118', 'Arroz parboilizado Tio João', { brand: 'Tio João', barcode: '7893500018469', origin: 'open-food-facts', values: values(352, 7.2, 78, 0.8) }),
  item('ali_05510', 'Arroz doce', { origin: 'team', category: 'sweets-and-desserts', values: values(160, 3.5, 28, 3.8) }),
];
/** The catalog of the prototypes has more than the items it shows. */
const TOTAL = 8412;
const RICE_TOTAL = 124;

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const summaryOf = ({ id, name, barcode, category, origin, status, verified, values: { kcal }, state }: FakeItem): ItemSummary => ({
  id, name, barcode, category, origin, status, verified, kcalPer100: kcal, state,
});

/** Changes last until the page is reloaded. */
export function createFakeBaseCatalog(): BaseCatalog {
  let items = ITEMS;
  const found = (id: string) => {
    const one = items.find((i) => i.id === id);
    if (!one) throw new CatalogRefusal('not-done');
    return one;
  };
  return {
    async search({ term, status, verified, origin }) {
      const matches = items.filter(
        (i) =>
          (!term || [i.name, i.brand, i.barcode, i.id].some((text) => text !== null && plain(text).includes(plain(term)))) &&
          (!status || i.status === status) &&
          (verified === undefined || i.verified === verified) &&
          (!origin || i.origin === origin),
      );
      const everyItem = status !== 'inactive' && verified === undefined && !origin;
      const total = everyItem && !term ? TOTAL : everyItem && term === 'arroz' ? RICE_TOTAL : matches.length;
      return { items: matches.map(summaryOf), total, nextCursor: total > matches.length ? 'more' : null };
    },
    get: async (id) => {
      const { history, category: _, ...one } = found(id);
      return { item: one, history };
    },
    prepareRevision: async () => crypto.randomUUID(),
    async revise({ itemId, version, changes, labelChecked, reason }) {
      const before = found(itemId);
      if (before.version !== version) throw new CatalogRefusal('version-conflict');
      const next = changes.values;
      if (next && next.proteinG + next.carbsG + next.fatG > 100) throw new CatalogRefusal('invalid-values');
      const diff: FieldChange[] = [];
      const compare = (field: string, from: unknown, to: unknown) => void (from === to || diff.push({ field, before: from, after: to }));
      if (changes.name !== undefined) compare('name', before.name, changes.name);
      if (changes.brand !== undefined) compare('brand', before.brand, changes.brand);
      if (next) for (const macro of MACROS as readonly Macro[]) compare(`values.${macro}`, before.values[macro], next[macro]);
      if (changes.status) compare('status', before.status, changes.status);
      const verified = labelChecked || (before.verified && !diff.some(({ field }) => field.startsWith('values.')));
      compare('verified', before.verified, verified);
      const at = new Date();
      const entry: HistoryEntry = { version: version + 1, at, by: 'Caio', channel: 'web', batchId: null, reason, changes: diff };
      items = items.map((i) => (i === before ? { ...i, ...changes, verified, version: entry.version, updatedAt: at, history: [entry, ...i.history] } : i));
      return { version: entry.version };
    },
    export: async (filter) => ({ items: filter.term === 'arroz' ? RICE_TOTAL : items.length, url: 'data:text/csv;charset=utf-8,', fileName: 'catalogo.csv' }),
  };
}

const suggestion = (id: string, name: string, over: Partial<FoodSuggestion> & { readonly state?: FoodState }): FoodSuggestion => ({
  id, name, barcode: null, values: null, state: 'solid', families: 1, sentAt: DECEMBER(12, 10), similarTo: null, ...over,
});

export function createFakeSuggestionQueue(): SuggestionQueue {
  let suggestions = [
    suggestion('sug_1', 'Granola Mãe Terra Tradicional', { barcode: '7896496917013', values: values(410, 9, 64, 13), families: 3, sentAt: DECEMBER(11, 10) }),
    suggestion('sug_2', 'Pão de forma integral Wickbold', { barcode: '7896066301365', similarTo: 'ali_04110' }),
  ];
  return {
    list: async () => ({ suggestions, nextCursor: null }),
    prepareReview: async () => crypto.randomUUID(),
    review: async ({ suggestion: { id } }) => {
      suggestions = suggestions.filter((s) => s.id !== id);
    },
  };
}
