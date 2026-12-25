// The base catalog in the management API (codigo/contratos/nutrition/admin).
import { queryPath } from '@mfp/contracts';
import { command, query, type HttpClient } from '@mfp/web-networking';
import {
  PAGE_SIZE,
  type BaseCatalog,
  type CatalogItem,
  type Channel,
  type FieldChange,
  type FoodState,
  type ItemRevision,
  type ItemStatus,
  type ItemSummary,
  type Macros,
  type Origin,
} from '../../domain/base-catalog.ts';
import type { FoodSuggestion, SuggestionQueue, SuggestionReview } from '../../domain/food-suggestions.ts';
import { confirmed, prepared, refusing } from './two-step.ts';

interface SummaryDto {
  readonly baseFoodId: string;
  readonly name: string;
  readonly barcode?: string | null;
  readonly category: string;
  readonly origin: Origin;
  readonly status: ItemStatus;
  readonly verified: boolean;
  readonly energyKcalPer100?: number;
  readonly state: FoodState;
}
interface ItemDto {
  readonly baseFoodId: string;
  readonly name: string;
  readonly brand?: string;
  readonly barcode?: string;
  readonly origin: Origin;
  readonly status: ItemStatus;
  readonly verified: boolean;
  readonly version: number;
  readonly updatedAt?: string;
  readonly state: FoodState;
  readonly values: Macros;
  readonly measures?: readonly { readonly kind: string; readonly name?: string; readonly baseAmount: number }[];
}
interface EntryDto {
  readonly version: number;
  readonly at: string;
  readonly by: string;
  readonly channel: Channel;
  readonly batchId: string | null;
  readonly reason?: string | null;
  readonly changes: readonly { readonly field: string; readonly before?: unknown; readonly after?: unknown }[];
}
interface SuggestionDto {
  readonly suggestionId: string;
  readonly name: string;
  readonly barcode?: string | null;
  readonly energyKcalPer100?: number;
  readonly proteinGPer100?: number;
  readonly carbsGPer100?: number;
  readonly fatGPer100?: number;
  readonly state: FoodState;
  readonly familiesCount: number;
  readonly firstSeenAt: string;
  readonly possibleDuplicateOf: string | null;
}

const summaryOf = (dto: SummaryDto): ItemSummary => ({
  id: dto.baseFoodId,
  name: dto.name,
  barcode: dto.barcode ?? null,
  category: dto.category,
  origin: dto.origin,
  status: dto.status,
  verified: dto.verified,
  kcalPer100: dto.energyKcalPer100 ?? null,
  state: dto.state,
});

const itemOf = (dto: ItemDto): CatalogItem => ({
  id: dto.baseFoodId,
  name: dto.name,
  brand: dto.brand ?? null,
  barcode: dto.barcode ?? null,
  origin: dto.origin,
  status: dto.status,
  verified: dto.verified,
  version: dto.version,
  updatedAt: dto.updatedAt ? new Date(dto.updatedAt) : null,
  state: dto.state,
  values: dto.values,
  measures: (dto.measures ?? []).map(({ kind, name, baseAmount }) => ({ kind, name: name ?? null, amount: baseAmount })),
});

const changeOf = ({ field, before, after }: EntryDto['changes'][number]): FieldChange => ({ field, before: before ?? null, after: after ?? null });

const suggestionOf = (dto: SuggestionDto): FoodSuggestion => {
  const { energyKcalPer100: kcal, proteinGPer100: proteinG, carbsGPer100: carbsG, fatGPer100: fatG } = dto;
  const known = kcal !== undefined && proteinG !== undefined && carbsG !== undefined && fatG !== undefined;
  return {
    id: dto.suggestionId,
    name: dto.name,
    barcode: dto.barcode ?? null,
    values: known ? { kcal, proteinG, carbsG, fatG } : null,
    state: dto.state,
    families: dto.familiesCount,
    sentAt: new Date(dto.firstSeenAt),
    similarTo: dto.possibleDuplicateOf,
  };
};

/** JSON in base64url: the term may be personal data, and the URL is kept by logs and by the browser (DEC-437). */
const headerParams = (params: object): string => {
  const bytes = new TextEncoder().encode(JSON.stringify(params));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
};

export function createHttpBaseCatalog(http: HttpClient): BaseCatalog {
  const bodyOf = ({ itemId, version, changes, labelChecked, reason }: ItemRevision) => ({
    baseFoodId: itemId,
    expectedVersion: version,
    changes,
    labelChecked,
    reason: { category: 'data-correction', text: reason },
  });
  return {
    async search(filter, options) {
      const { term, ...criteria } = filter;
      const { data } = await http.request<{ readonly items: readonly SummaryDto[]; readonly total: number; readonly nextCursor: string | null }>({
        method: 'GET',
        path: queryPath('nutrition', 1, 'AdminSearchBaseFoods'),
        query: { ...criteria, limit: options?.limit ?? PAGE_SIZE, ...(options?.cursor ? { cursor: options.cursor } : {}) },
        ...(term ? { headers: { 'X-Mfp-Admin-Params': headerParams({ term }) } } : {}),
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { ...data, items: data.items.map(summaryOf) };
    },
    async get(itemId, options) {
      const { item, history } = await query<{ readonly item: ItemDto; readonly history: readonly EntryDto[] }>(http, {
        service: 'nutrition',
        name: 'AdminGetBaseFood',
        params: { baseFoodId: itemId },
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { item: itemOf(item), history: history.map(({ at, reason, changes, ...entry }) => ({ ...entry, at: new Date(at), reason: reason ?? null, changes: changes.map(changeOf) })) };
    },
    prepareRevision: (revision) => prepared(http, 'AdminUpdateBaseFood', bodyOf(revision)),
    revise: (revision, confirmationId) => confirmed<{ readonly version: number }>(http, 'AdminUpdateBaseFood', bodyOf(revision), confirmationId),
    export: (filter) =>
      refusing(async () => {
        const { result } = await command<{ readonly items: number; readonly download: { readonly url: string; readonly fileName: string } }>(http, {
          service: 'nutrition',
          name: 'AdminExportBaseFoods',
          body: filter,
        });
        if (!result) throw new Error('export without result');
        return { items: result.items, url: result.download.url, fileName: result.download.fileName };
      }),
  };
}

const DECISION = { approve: 'approve', reject: 'reject', merge: 'duplicate' } as const;

export function createHttpSuggestionQueue(http: HttpClient): SuggestionQueue {
  const bodyOf = ({ suggestion, decision, reason }: SuggestionReview) => ({
    decisions: [{ suggestionId: suggestion.id, decision: DECISION[decision.type], ...(decision.type === 'merge' ? { duplicateOf: decision.itemId } : {}) }],
    reason: { category: 'data-correction', text: reason },
  });
  return {
    async list(options) {
      const { items, nextCursor } = await query<{ readonly items: readonly SuggestionDto[]; readonly nextCursor: string | null }>(http, {
        service: 'nutrition',
        name: 'AdminListFoodSuggestions',
        ...(options?.cursor ? { params: { cursor: options.cursor } } : {}),
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { suggestions: items.map(suggestionOf), nextCursor };
    },
    prepareReview: (review) => prepared(http, 'AdminReviewFoodSuggestions', bodyOf(review)),
    review: async (review, confirmationId) => void (await confirmed(http, 'AdminReviewFoodSuggestions', bodyOf(review), confirmationId)),
  };
}
