import type { CloudEvent } from '@mfp/contracts';

/** A message of a queue of this service: an event of the bus, or one it wrote to itself in the same shape. */
export const parseEvent = (body: string): CloudEvent => {
  const parsed = JSON.parse(body) as { detail?: unknown } & Partial<CloudEvent>;
  const event = (parsed.detail ?? parsed) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string' || !event.familyid) throw new Error('The message is not a CloudEvent 1.0.');
  return event as CloudEvent;
};
