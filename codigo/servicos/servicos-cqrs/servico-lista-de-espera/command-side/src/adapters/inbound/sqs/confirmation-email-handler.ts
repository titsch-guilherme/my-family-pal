import type { CloudEvent } from '@mfp/contracts';
import { createEventConsumer, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { SendOutcome } from '../../../application/confirmation-email.ts';

const REQUESTED = 'mfp.waitlist.WaitlistSignupRequested.v1';

/**
 * EventBridge delivers the whole event through SQS, the CloudEvent in `detail` (03-cqrs-e-eventos §1). The list's
 * events have no `familyid` (ADR-0037), so it is not checked here.
 */
export const parseWaitlistEvent = (body: string): CloudEvent => {
  const parsed = JSON.parse(body) as { detail?: unknown };
  const event = (parsed.detail ?? parsed) as Partial<CloudEvent>;
  if (event.specversion !== '1.0' || typeof event.id !== 'string' || typeof event.type !== 'string') {
    throw new Error('Message is not a valid CloudEvent 1.0.');
  }
  return event as CloudEvent;
};

/** SQS input adapter of the confirmation email reaction (ADR-0037 §2). */
export const createConfirmationEmailHandler = (
  send: (event: { entryId: string }) => Promise<SendOutcome>,
  worker: Worker,
): ((event: SqsEventLike) => Promise<SqsBatchResponseLike>) =>
  createEventConsumer({ worker, projection: 'confirmation-email', parse: parseWaitlistEvent }, async (event) => {
    if (event.type !== REQUESTED) return 'ignored';
    const { entryId } = event.data as { entryId?: unknown };
    if (typeof entryId !== 'string') throw new Error('WaitlistSignupRequested without entryId.');
    return send({ entryId });
  });
