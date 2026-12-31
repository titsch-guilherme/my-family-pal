import type { CloudEvent } from '@mfp/contracts';
import { createHash } from 'node:crypto';
import type { Delivery } from '../../../ports/delivery.ts';
import { SERVICE_NAME, SERVICE_SLUG } from '../../../service-info.ts';

/** Message of this service to itself: it never goes to the bus, so it is not in the contracts. */
export const REMINDER_DUE = `mfp.${SERVICE_SLUG}.ReminderDue.v1`;

/** The same for the same reminder and time, and nothing can be read from it. */
export const deliveryName = ({ familyId, reminderId, fireAt }: Delivery): string => `r-${createHash('sha256').update(JSON.stringify([familyId, reminderId, fireAt])).digest('hex').slice(0, 48)}`;

/** Its time is the one of the reminder, so the delay the consumer measures is how late it goes out (RNF-DISP-010). */
export const deliveryMessage = (delivery: Delivery): Partial<CloudEvent> => ({
  specversion: '1.0',
  id: deliveryName(delivery),
  source: `mfp/${SERVICE_NAME}`,
  type: REMINDER_DUE,
  time: delivery.fireAt,
  familyid: delivery.familyId,
  aggregateid: delivery.reminderId,
  data: { reminderId: delivery.reminderId, attempt: delivery.attempt },
});

export const deliveryOf = ({ type, familyid, time, data }: CloudEvent): Delivery => {
  if (type !== REMINDER_DUE) throw new Error(`Unexpected message ${type}.`);
  const { reminderId, attempt } = data as { reminderId: string; attempt: number };
  return { familyId: familyid, reminderId, fireAt: time, attempt };
};
