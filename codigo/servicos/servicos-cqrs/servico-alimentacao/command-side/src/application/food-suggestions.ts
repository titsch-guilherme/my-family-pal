// The queue of the products the families registered (RF-BKO-CATBASE-006): what enters it, and the operators' review.
import type { AdminCommandOutput, CommandCall, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import type { BaseItem, BaseItemChanges } from '../domain/base-catalog.ts';
import { barcodeOfBranded, isBrandedId } from '../domain/branded-food.ts';
import { suggestionLine, suggestionsBatch } from '../domain/catalog-batch.ts';
import { NO_FAMILY, event } from '../domain/events.ts';
import { approvedItem, barcodeForms, pendingSuggestion, suggestionOf, type FoodSuggestion, type Settlement } from '../domain/food-suggestion.ts';
import type { FamilyFood } from '../domain/food.ts';
import type { BaseCatalogStore } from '../ports/base-catalog-store.ts';
import type { BatchQueue, CatalogBatchStore } from '../ports/catalog-batches.ts';
import type { FoodSuggestionStore } from '../ports/food-suggestions.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator, type WriteStore } from '../ports/write-store.ts';
import { inParallel } from './in-parallel.ts';

export interface CollectDeps {
  readonly store: Pick<WriteStore, 'get'>;
  readonly catalog: Pick<BaseCatalogStore, 'ownersOf'>;
  readonly suggestions: FoodSuggestionStore;
  readonly clock: Clock;
}

const ownerOf = async (catalog: Pick<BaseCatalogStore, 'ownersOf'>, barcode: string): Promise<string | undefined> => [...(await catalog.ownersOf(barcodeForms(barcode))).values()][0];

/** A family registered a product. Answers whether the queue changed; doing it twice does not count twice. */
export const collectSuggestion =
  ({ store, catalog, suggestions, clock }: CollectDeps) =>
  async ({ familyId, foodId }: { readonly familyId: string; readonly foodId: string }): Promise<boolean> => {
    const food = (await store.get<FamilyFood>(familyId, 'food', foodId))?.data;
    const suggestion = food && suggestionOf(food, clock.now());
    if (!suggestion?.values.barcode || (await ownerOf(catalog, suggestion.values.barcode)) !== undefined) return false;
    return suggestions.add(familyId, suggestion);
  };

export interface SuggestionDecision {
  readonly suggestionId: string;
  readonly decision: 'approve' | 'reject' | 'duplicate';
  readonly duplicateOf?: string;
  readonly edits?: BaseItemChanges;
}

export interface ReviewSuggestions {
  readonly decisions: ReadonlyArray<SuggestionDecision>;
  readonly reason: Reason;
}

export interface ReviewedSuggestions {
  readonly approved: number;
  readonly rejected: number;
  readonly merged: number;
  readonly batchId: string | null;
}

export interface ReviewDeps {
  readonly catalog: BaseCatalogStore;
  /** Which item each code belongs to, branded products included. */
  readonly owners: Pick<BaseCatalogStore, 'ownersOf'>;
  readonly batches: CatalogBatchStore;
  readonly queue: BatchQueue;
  readonly suggestions: FoodSuggestionStore;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

/** A decision that can be carried out. `item`: the one an approval creates. */
interface Verdict {
  readonly suggestion: FoodSuggestion;
  readonly state: Settlement['state'];
  readonly item?: BaseItem;
  readonly baseFoodId: string | null;
}

const count = (verdicts: ReadonlyArray<Verdict>, state: Verdict['state']): number => verdicts.filter((verdict) => verdict.state === state).length;
const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

const effectOf = (verdicts: ReadonlyArray<Verdict>): string => {
  const [approved, rejected, merged] = [count(verdicts, 'approved'), count(verdicts, 'rejected'), count(verdicts, 'duplicate')];
  const effects = [
    ...(approved > 0 ? [`cria ${plural(approved, 'item', 'itens')} no catálogo de todas as famílias, sem o selo Verificado`] : []),
    ...(rejected > 0 ? [`recusa ${plural(rejected, 'sugestão', 'sugestões')}`] : []),
    ...(merged > 0 ? [`tira da fila ${plural(merged, 'sugestão repetida', 'sugestões repetidas')}`] : []),
  ].join('; ');
  return `${effects.charAt(0).toUpperCase()}${effects.slice(1)}.`;
};

/** RF-BKO-CATBASE-006: approves, declines or merges suggestions. Two approvals or more are a batch, which can be undone as one. */
export const reviewSuggestions = ({ catalog, owners, batches, queue, suggestions, clock, ids }: ReviewDeps): TwoStepCommand<ReviewSuggestions, ReviewedSuggestions> => {
  const nextId = () => ids.next();

  /** Which of these items there are. A branded product lives apart from the rest, and its id is its code. */
  const existing = async (foodIds: ReadonlyArray<string>): Promise<ReadonlySet<string>> => {
    const [items, products] = await Promise.all([catalog.findMany(foodIds.filter((id) => !isBrandedId(id))), owners.ownersOf(foodIds.filter(isBrandedId).map(barcodeOfBranded))]);
    return new Set([...items.keys(), ...products.values()]);
  };

  /** Every decision checked before any of them takes effect. */
  const judge = async (decisions: ReadonlyArray<SuggestionDecision>): Promise<Verdict[]> => {
    const wanted = decisions.map(({ suggestionId }) => suggestionId);
    if (new Set(wanted).size < wanted.length) throw new DomainError('repeated_suggestion', 'A mesma sugestão aparece mais de uma vez.', 400);
    const [found, targets] = await Promise.all([suggestions.findMany(wanted), existing([...new Set(decisions.flatMap(({ duplicateOf }) => duplicateOf ?? []))])]);
    const items = new Map<string, BaseItem>();
    const verdictOf = ({ suggestionId, decision, duplicateOf, edits }: SuggestionDecision): Verdict => {
      const suggestion = pendingSuggestion(found.get(suggestionId));
      if (decision === 'reject') return { suggestion, state: 'rejected', baseFoodId: null };
      if (decision === 'duplicate') {
        if (duplicateOf === undefined || !targets.has(duplicateOf)) throw new NotFoundError('Item não encontrado no catálogo base.', 'base_food_not_found');
        return { suggestion, state: 'duplicate', baseFoodId: duplicateOf };
      }
      const item = approvedItem(suggestion, edits, nextId);
      items.set(suggestionId, item);
      return { suggestion, state: 'approved', item, baseFoodId: item.foodId };
    };
    const problems: { index: number; error: DomainError }[] = [];
    const verdicts = decisions.flatMap((decision, index) => {
      try {
        return [verdictOf(decision)];
      } catch (error) {
        if (!(error instanceof DomainError)) throw error;
        problems.push({ index, error });
        return [];
      }
    });
    const codeOf = ({ suggestionId }: SuggestionDecision) => items.get(suggestionId)?.barcode ?? undefined;
    const owned = await owners.ownersOf([...new Set(decisions.flatMap((decision) => (codeOf(decision) === undefined ? [] : barcodeForms(codeOf(decision) ?? ''))))]);
    const taken = new Set<string>();
    decisions.forEach((decision, index) => {
      const forms = codeOf(decision) === undefined ? [] : barcodeForms(codeOf(decision) ?? '');
      if (forms.some((form) => owned.has(form) || taken.has(form))) problems.push({ index, error: new ConflictError('Já existe um item com este código. Marque como duplicata.', 'duplicate_barcode') });
      for (const form of forms) taken.add(form);
    });
    const [first] = problems;
    if (first && decisions.length === 1) throw first.error;
    if (first) {
      throw new DomainError(
        'suggestions_refused',
        `${plural(problems.length, 'decisão não pode ser feita', 'decisões não podem ser feitas')}. Nada mudou.`,
        422,
        problems.map(({ index, error }) => ({ pointer: `/decisions/${index}`, detail: error.message })),
      );
    }
    return verdicts;
  };

  const approve = async (verdict: Verdict & { readonly item: BaseItem }, settlement: Settlement, output: AdminCommandOutput<ReviewedSuggestions>, { operator, channel }: Session, reason: Reason, { ctx, idempotency }: CommandCall) => {
    const { item } = verdict;
    const now = clock.now();
    await catalog.write({
      before: undefined,
      item,
      entry: { foodId: item.foodId, version: 1, at: now.toISOString(), change: 'created', changes: [], previous: null, operatorId: operator.operatorId, operatorName: operator.name, channel, reason: reason.text, batchId: null },
      event: event('BaseFoodChanged', { eventId: ids.next(), kind: 'basefood', aggregateId: item.foodId, familyId: NO_FAMILY, now, data: { baseFoodId: item.foodId, version: 1, change: 'created', batchId: null } }),
      meta: { correlationId: ctx.correlationId, traceparent: ctx.traceparent, causationId: idempotency.key, actorType: 'admin' },
      suggestion: settlement,
      idempotency: idempotency.recordFor(output),
    });
  };

  return {
    async preview({ decisions }) {
      const verdicts = await judge(decisions);
      const [only, ...others] = verdicts;
      const target =
        only && others.length === 0
          ? ({ type: 'baseFood', id: only.baseFoodId ?? only.suggestion.suggestionId, label: only.suggestion.values.name } as const)
          : ({ type: 'batch', id: 'suggestions', label: `${verdicts.length} sugestões` } as const);
      return { effect: effectOf(verdicts), target };
    },
    async execute({ decisions, reason }, session, call) {
      const verdicts = await judge(decisions);
      const { operator, channel } = session;
      const now = clock.now();
      const settlementOf = ({ suggestion: { suggestionId, firstSeenAt }, state, baseFoodId }: Verdict): Settlement => ({ suggestionId, firstSeenAt, state, baseFoodId, operatorId: operator.operatorId, reason: reason.text, at: now.toISOString() });
      const approvals = verdicts.flatMap((verdict) => (verdict.item ? [{ ...verdict, item: verdict.item }] : []));
      const outputOf = (batchId: string | null) => ({
        ...(batchId === null ? {} : { aggregateId: batchId }),
        result: { approved: approvals.length, rejected: count(verdicts, 'rejected'), merged: count(verdicts, 'duplicate'), batchId },
        // The trail is where a refusal of many stays: only the approvals become a batch.
        changes: verdicts.map(({ suggestion, state }) => ({ field: `suggestion.${suggestion.suggestionId}`, before: 'pending', after: state })),
      });
      // Someone may have reviewed one of them just now: that review stands.
      const settleAll = (pending: ReadonlyArray<Verdict>) => inParallel(pending, async (verdict) => void (await suggestions.settle(settlementOf(verdict))));

      if (approvals.length > 1) {
        const batchId = await batches.nextId();
        const author = { operatorId: operator.operatorId, operatorName: operator.name, channel, reason: reason.text, at: now.toISOString() };
        const output = outputOf(batchId);
        await batches.putLines(batchId, approvals.map(({ item }, index) => ({ index, line: suggestionLine(index + 1, item) })));
        await batches.create(suggestionsBatch(batchId, author, approvals.length, now), call.idempotency.recordFor(output));
        await settleAll(verdicts);
        await queue.send({ batchId, phase: 'apply', from: 0, correlationId: call.ctx.correlationId, traceparent: call.ctx.traceparent });
        return output;
      }

      // The first write carries the idempotency record.
      const output = outputOf(null);
      const [first, ...others] = [...approvals, ...verdicts.filter(({ item }) => !item)];
      if (!first) throw new DomainError('no_changes', 'Nenhuma decisão.');
      const taken = () => new ConflictError('Outra pessoa revisou esta sugestão agora. Atualize a fila.', 'suggestion_already_reviewed');
      if (first.item) {
        try {
          await approve({ ...first, item: first.item }, settlementOf(first), output, session, reason, call);
        } catch (error) {
          throw error instanceof ConcurrentUpdateError ? taken() : error;
        }
      } else if (!(await suggestions.settle(settlementOf(first), call.idempotency.recordFor(output)))) throw taken();
      await settleAll(others);
      return output;
    },
  };
};
