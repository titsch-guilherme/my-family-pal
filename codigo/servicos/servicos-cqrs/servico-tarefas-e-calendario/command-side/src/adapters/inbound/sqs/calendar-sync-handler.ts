import type { CloudEvent } from '@mfp/contracts';
import { connectionIdOf } from '@mfp/servico-tarefas-e-calendario-shared';
import { createEventConsumer, createWorker, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { CalendarSync, SyncOutcome } from '../../../application/calendar-sync.ts';
import { SERVICE_NAME } from '../../../service-info.ts';
import { SYNC_REQUESTED } from '../../outbound/sqs/sync-message.ts';

const parse = (body: string): CloudEvent => {
  const parsed = JSON.parse(body) as { detail?: unknown } & Partial<CloudEvent>;
  const event = (parsed.detail ?? parsed) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string' || !event.familyid) throw new Error('The message is not a CloudEvent 1.0.');
  return event as CloudEvent;
};

const silentWorker = (): Worker => createWorker({ service: 'calendar-sync', side: 'command', env: 'test', stream: { write() {} } });

/** What each event means to the connected calendars. Everything here may be delivered twice or late. */
export const calendarSyncOf =
  (calendars: CalendarSync) =>
  async ({ type, familyid: familyId, data }: CloudEvent): Promise<SyncOutcome | 'ignored' | 'ended'> => {
    const { calendarId, connectionId, memberId, reason } = (data ?? {}) as Readonly<Record<string, string>>;
    if (type === SYNC_REQUESTED) return calendars.synchronize({ familyId, calendarId: calendarId as string }, reason === 'asked');
    switch (type.replace(/^mfp\.|\.v\d+$/g, '')) {
      case 'planner.ExternalCalendarAdded':
      case 'planner.ExternalCalendarUpdated':
        return calendars.synchronize({ familyId, calendarId: calendarId as string });
      case 'planner.ExternalCalendarRemoved':
        await calendars.forget(familyId, connectionIdOf(calendarId as string));
        return 'ended';
      case 'planner.CalendarAccountDisconnected':
        await calendars.forget(familyId, connectionId as string);
        return 'ended';
      // Whoever deletes the account leaves the family first, with one of these events.
      case 'family.MemberLeft':
      case 'family.MemberRemoved':
        await calendars.memberGone(familyId, memberId, type.includes('MemberLeft') ? 'memberLeft' : 'memberRemoved');
        return 'ended';
      case 'family.FamilyDeleted':
        await calendars.memberGone(familyId, undefined, 'familyDeleted');
        return 'ended';
      default:
        return 'ignored';
    }
  };

export const createCalendarSyncHandler = (calendars: CalendarSync, worker: Worker = silentWorker()) => {
  const handle = calendarSyncOf(calendars);
  return createEventConsumer({ worker, projection: 'connected-calendars', parse }, (event) => handle(event));
};

export interface EntrySettings {
  readonly env: string;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

/** From the queue: reads one calendar and updates its copy. From the schedule: queues the calendars whose time has come. */
export const createCalendarSyncEntry = (calendars: CalendarSync, { env, version, logLevel, pseudonymSecret }: EntrySettings) => {
  const worker = createWorker({ service: `${SERVICE_NAME}-calendar-sync`, metricsService: SERVICE_NAME, side: 'command', env, version, ...(logLevel ? { logLevel } : {}), ...(pseudonymSecret ? { pseudonymSecret } : {}) });
  const consume = createCalendarSyncHandler(calendars, worker);
  return async (event: SqsEventLike | { readonly Records?: undefined }) => {
    if (event.Records) return consume(event);
    const due = await calendars.sweep();
    worker.log.info({ operation: 'calendar-sweep', outcome: 'ok', due }, 'calendars due');
    return { due };
  };
};
