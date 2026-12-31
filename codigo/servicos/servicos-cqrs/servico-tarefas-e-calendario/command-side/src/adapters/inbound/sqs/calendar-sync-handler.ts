import type { CloudEvent } from '@mfp/contracts';
import { connectionIdOf } from '@mfp/servico-tarefas-e-calendario-shared';
import type { CalendarSync, SyncOutcome } from '../../../application/calendar-sync.ts';
import { SYNC_REQUESTED } from '../../outbound/sqs/sync-message.ts';
import { createWorkerEntry, type EntrySettings } from './worker-entry.ts';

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

export const createCalendarSyncEntry = (calendars: CalendarSync, settings: EntrySettings) =>
  createWorkerEntry({ name: 'calendar-sync', projection: 'connected-calendars', handle: calendarSyncOf(calendars), sweep: calendars.sweep }, settings);
