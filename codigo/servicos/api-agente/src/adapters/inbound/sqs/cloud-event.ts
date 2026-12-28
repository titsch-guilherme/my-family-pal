import type { CloudEvent } from '@mfp/contracts';

/** EventBridge puts the CloudEvent in `detail`; a message sent again from the DLQ may be the event itself. */
export const parseCloudEvent = (body: string): CloudEvent => {
  const message = JSON.parse(body) as { detail?: unknown };
  const event = (message.detail ?? message) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') throw new Error('Message is not a valid CloudEvent 1.0.');
  return event as CloudEvent;
};
