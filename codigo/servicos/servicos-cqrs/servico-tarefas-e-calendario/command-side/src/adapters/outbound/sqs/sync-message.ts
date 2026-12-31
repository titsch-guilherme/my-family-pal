import type { CloudEvent } from '@mfp/contracts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Message of this service to itself: it never goes to the bus, so it is not in the contracts. */
export const SYNC_REQUESTED = `mfp.${SERVICE_SLUG}.CalendarSyncRequested.v1`;

/** As an event, so that the queue has one kind of message whoever writes it. */
export const syncMessage = (id: string, familyId: string, calendarId: string, reason: 'asked' | 'due', now: Date): Partial<CloudEvent> => ({
  specversion: '1.0',
  id,
  source: `mfp/${SERVICE_NAME}`,
  type: SYNC_REQUESTED,
  time: now.toISOString(),
  familyid: familyId,
  aggregateid: calendarId,
  data: { calendarId, reason },
});
