import type { CloudEvent } from '@mfp/contracts';
import type { PlanRef } from '../../../ports/reminder-plans.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Message of this service to itself: it never goes to the bus, so it is not in the contracts. */
export const PLAN_REQUESTED = `mfp.${SERVICE_SLUG}.ReminderPlanRequested.v1`;

/** As an event, so that the queue has one kind of message whoever writes it. */
export const planMessage = (id: string, { familyId, planId }: PlanRef, now: Date): Partial<CloudEvent> => ({
  specversion: '1.0',
  id,
  source: `mfp/${SERVICE_NAME}`,
  type: PLAN_REQUESTED,
  time: now.toISOString(),
  familyid: familyId,
  aggregateid: planId,
  data: { planId },
});
