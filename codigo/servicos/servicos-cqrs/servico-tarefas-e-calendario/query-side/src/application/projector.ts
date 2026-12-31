import { isDeepStrictEqual } from 'node:util';
import type { CloudEvent } from '@mfp/contracts';
import { applyFamilyEvent, connectionIdOf, type DocKind } from '@mfp/servico-tarefas-e-calendario-shared';
import { DirectoryConflictError, FamilyDeletedError, type ReadModelRepository, type WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

const PLANNER = `mfp.${SERVICE_SLUG}.`;
const FAMILY = 'mfp.family.';
const MAX_ATTEMPTS = 3;

type Data = Readonly<Record<string, unknown>>;

const nameOf = (type: string): string => type.replace(/^mfp\.[a-z-]+\./, '').replace(/\.v\d+$/, '');

/** Documents an event about stars and rewards touched. */
const touchedByStars = (name: string, event: CloudEvent, data: Data): Array<readonly [DocKind, string]> | undefined => {
  const { memberId, rewardId, requestId } = data as Readonly<Record<string, string>>;
  switch (name) {
    // The line has the id of its event, and goes before the balance that counts it.
    case 'StarsChanged':
      return [['STAR', `${memberId}~${event.id}`], ['BALANCE', memberId as string]];
    case 'RewardSaved':
    case 'RewardDeleted':
      return [['REWARD', rewardId as string]];
    case 'RewardRequested':
    case 'RewardRequestDeclined':
      return [['REQUEST', requestId as string], ['BALANCE', memberId as string]];
    // An accepted request is the aggregate of the event; an adult who redeems has none, and nothing is found.
    case 'RewardRedeemed':
      return [['REQUEST', event.aggregateid as string], ['BALANCE', memberId as string]];
    default:
      return undefined;
  }
};

/** Documents an event touched. A mark also moves its series: the open link of a chain, or a finished chore. */
const touched = (event: CloudEvent, data: Data): Array<readonly [DocKind, string]> => {
  const stars = touchedByStars(nameOf(event.type), event, data);
  if (stars) return stars;
  const { seriesId, occurrenceKey, newSeriesId, templateId, eventId, connectionId, calendarId } = data;
  // "This and the next ones" starts another event, which has an event of its own (CalendarEventCreated).
  if (typeof eventId === 'string') return [['CALEVENT', eventId]];
  if (typeof connectionId === 'string') return [['CONNECTION', connectionId]];
  if (typeof calendarId === 'string') return [['CONNECTION', connectionIdOf(calendarId)]];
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
      const isKnown = isDeepStrictEqual(next, stored?.directory);
      try {
        if (!isKnown) await read.putDirectory(next, stored?.version);
        return isKnown ? 'skipped' : 'applied';
      } catch (error) {
        if (error instanceof FamilyDeletedError) return 'skipped';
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
      if (!doc) continue;
      // The account of a connection that ended stays only where the access is given back, which has no event (DEC-1259).
      await read.putIfNewer(doc.kind === 'CONNECTION' && doc.deleted ? { ...doc, accountLabel: null, calendars: [] } : doc);
      // The requests a deleted reward took with it.
      if (doc.kind === 'REWARD') refs.push(...doc.cancelled.flatMap(({ requestId, memberId }) => [['REQUEST', requestId] as const, ['BALANCE', memberId] as const]));
    }
    return refs.length > 0 ? 'applied' : 'ignored';
  };
};

export type Projector = ReturnType<typeof createProjector>;
