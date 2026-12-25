import type { CloudEvent } from '@mfp/contracts';
import { applyFamilyEvent, type DocKind } from '@mfp/servico-tarefas-e-calendario-shared';
import { DirectoryConflictError, type ReadModelRepository, type WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';

export type ProjectionOutcome = 'applied' | 'ignored';

const PLANNER = `mfp.${SERVICE_SLUG}.`;
const FAMILY = 'mfp.family.';
const MAX_ATTEMPTS = 3;

type Data = Readonly<Record<string, unknown>>;

const nameOf = (type: string): string => type.replace(/^mfp\.[a-z-]+\./, '').replace(/\.v\d+$/, '');

/** Documents an event touched. A mark also moves its series: the open link of a chain, or a finished chore. */
const touched = (event: CloudEvent, data: Data): Array<readonly [DocKind, string]> => {
  const { seriesId, occurrenceKey, newSeriesId, templateId } = data;
  if (typeof templateId === 'string') return [['TEMPLATE', templateId]];
  if (typeof occurrenceKey === 'string') return [['TASK', event.aggregateid as string], ['MARK', occurrenceKey]];
  return typeof seriesId === 'string' ? [seriesId, newSeriesId].flatMap((id) => (typeof id === 'string' ? [['TASK', id] as const] : [])) : [];
};

/**
 * Idempotent projector. Task events: re-reads from the write model what the event touched and moves the read model
 * forward, so duplicate and out-of-order deliveries converge on the current state. Identity events (`mfp.family.*`):
 * keeps the members of the family, used to authorize on both sides.
 */
export const createProjector = (read: ReadModelRepository, source: WriteModelSource) => {
  const projectFamily = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const name = nameOf(event.type);
    const data = (event.data ?? {}) as Data;
    // The events of an account belong to no family; the ones that matter here say which one it is in.
    const familyId = typeof data['familyId'] === 'string' ? data['familyId'] : event.familyid;
    if (name === 'FamilyDeleted') {
      await read.deleteDirectory(familyId);
      return 'applied';
    }
    for (let attempt = 1; ; attempt += 1) {
      const stored = await read.getDirectory(familyId);
      const next = applyFamilyEvent(stored?.directory ?? { familyId, members: [] }, name, data, event.time ?? new Date(0).toISOString());
      if (next === 'unchanged') return 'ignored';
      try {
        await read.putDirectory(next, stored?.version);
        return 'applied';
      } catch (error) {
        if (!(error instanceof DirectoryConflictError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  return async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type.startsWith(FAMILY)) return projectFamily(event);
    if (!event.type.startsWith(PLANNER)) return 'ignored';
    const refs = touched(event, (event.data ?? {}) as Data);
    for (const [kind, id] of refs) {
      const doc = await source.get(event.familyid, kind, id);
      if (doc) await read.putIfNewer(doc);
    }
    return refs.length > 0 ? 'applied' : 'ignored';
  };
};

export type Projector = ReturnType<typeof createProjector>;
