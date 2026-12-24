// The operators' commands on the base catalog (RF-BKO-CATBASE-*, RN-BKO-CATBASE-*; ADR-0046, ADR-0061).
import type { AdminCommand, CommandCall, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { reviseItem, type BaseItem, type BaseItemChanges, type FieldChange, type ItemRevision, type StoredBaseItem } from '../domain/base-catalog.ts';
import { NO_FAMILY, event } from '../domain/events.ts';
import type { BaseCatalogStore } from '../ports/base-catalog-store.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator } from '../ports/write-store.ts';

export interface BaseCatalogDeps {
  readonly catalog: BaseCatalogStore;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

export interface UpdateBaseFood {
  readonly baseFoodId: string;
  readonly expectedVersion: number;
  readonly changes: BaseItemChanges;
  readonly labelChecked?: boolean;
  readonly reason: Reason;
}

export interface UpdatedBaseFood {
  readonly version: number;
  readonly verified: boolean;
}

const MAX_ATTEMPTS = 3;

const FIELD_NAMES: Readonly<Record<string, string>> = {
  name: 'nome',
  brand: 'marca',
  barcode: 'código de barras',
  state: 'estado físico',
  category: 'categoria',
  'values.kcal': 'calorias',
  'values.proteinG': 'proteína',
  'values.carbsG': 'carboidrato',
  'values.fatG': 'gordura',
  measures: 'medidas',
  allergens: 'alérgenos',
  notForDiets: 'dietas',
};

const shown = (value: unknown): string => (value === null ? 'vazio' : typeof value === 'number' ? String(value).replace('.', ',') : String(value));

const described = ({ field, before, after }: FieldChange): string => {
  const name = FIELD_NAMES[field] ?? field.replace(/^nutrients\./, 'nutriente ');
  return Array.isArray(before) || Array.isArray(after) ? name : `${name} de ${shown(before)} para ${shown(after)}`;
};

/** What the operator reads before confirming: every family that uses the catalog sees the change. */
const effectOf = (before: BaseItem, { item, changes }: ItemRevision): string => {
  const edits = changes.filter(({ field }) => field !== 'status' && field !== 'verified').map(described);
  const effects = [
    ...(edits.length > 0 ? [`muda no catálogo de todas as famílias: ${edits.join('; ')}`] : []),
    ...(before.verified === item.verified ? [] : [item.verified ? 'recebe o selo Verificado' : 'perde o selo Verificado']),
    ...(before.active === item.active ? [] : [item.active ? 'volta às buscas das famílias' : 'some das buscas das famílias e continua valendo onde já foi usado']),
  ];
  return `"${before.name}" ${effects.join('; ')}.`;
};

/** RF-BKO-CATBASE-005 (and -004 for one item): corrects, deactivates or reactivates an item. */
export const updateBaseFood = ({ catalog, clock, ids }: BaseCatalogDeps): TwoStepCommand<UpdateBaseFood, UpdatedBaseFood> => {
  const revise = async ({ baseFoodId, expectedVersion, changes, labelChecked = false }: UpdateBaseFood): Promise<{ stored: StoredBaseItem; revision: ItemRevision }> => {
    const stored = await catalog.find(baseFoodId);
    if (!stored) throw new NotFoundError('Item não encontrado no catálogo base.', 'base_food_not_found');
    if (stored.version !== expectedVersion) throw new ConflictError('O item mudou depois que você o abriu. Abra de novo.', 'version_conflict');
    const revision = reviseItem(stored.item, changes, labelChecked, () => ids.next());
    if (!revision) throw new DomainError('no_changes', 'Nada muda no item.');
    const { barcode } = revision.item;
    if (barcode !== null && barcode !== stored.item.barcode) {
      const owner = await catalog.ownerOf(barcode);
      if (owner !== undefined && owner !== baseFoodId) {
        const name = (await catalog.find(owner))?.item.name ?? owner;
        throw new ConflictError(`Já existe um item com este código: ${name}.`, 'duplicate_barcode');
      }
    }
    return { stored, revision };
  };

  const write = async (body: UpdateBaseFood, { operator, channel }: Session, { ctx, idempotency }: CommandCall) => {
    const { stored, revision } = await revise(body);
    const { item, change, changes } = revision;
    const version = stored.version + 1;
    const now = clock.now();
    const output = { aggregateId: item.foodId, result: { version, verified: item.verified } };
    await catalog.write({
      before: stored,
      item,
      entry: {
        foodId: item.foodId,
        version,
        at: now.toISOString(),
        change,
        changes,
        previous: stored.item,
        operatorId: operator.operatorId,
        operatorName: operator.name,
        channel,
        reason: body.reason.text,
        batchId: null,
      },
      event: event('BaseFoodChanged', {
        eventId: ids.next(),
        kind: 'basefood',
        aggregateId: item.foodId,
        familyId: NO_FAMILY,
        now,
        data: { baseFoodId: item.foodId, version, change, batchId: null },
      }),
      meta: { correlationId: ctx.correlationId, traceparent: ctx.traceparent, causationId: idempotency.key, actorType: 'admin' },
      idempotency: idempotency.recordFor(output),
    });
    return output;
  };

  return {
    async preview(body) {
      const { stored, revision } = await revise(body);
      return { effect: effectOf(stored.item, revision), target: { type: 'baseFood', id: body.baseFoodId, label: stored.item.name } };
    },
    async execute(body, session, call) {
      for (let attempt = 1; ; attempt += 1) {
        try {
          return await write(body, session, call);
        } catch (error) {
          // Read again: the refusal then says what changed (the item, or the barcode someone took meanwhile).
          if (!(error instanceof ConcurrentUpdateError)) throw error;
          if (attempt >= MAX_ATTEMPTS) throw new ConflictError('Outra alteração aconteceu ao mesmo tempo. Tente de novo.', 'concurrent_update');
        }
      }
    },
    // The item's history keeps every field before and after, under this version.
    changes: ({ version }) => [{ field: 'version', before: version - 1, after: version }],
  } satisfies AdminCommand<UpdateBaseFood, UpdatedBaseFood>;
};
