import { ulid, type SqsBatchResponseLike, type SqsEventLike, type Worker } from '@mfp/service-kit';
import type { LeaveOutcome } from '../../../application/commands.ts';
import type { EventMetadata } from '../../../ports/waitlist.ts';

interface Recipient {
  readonly emailAddress?: string;
}

interface SesEvent {
  readonly eventType?: string;
  readonly notificationType?: string;
  readonly bounce?: { readonly bounceType?: string; readonly bouncedRecipients?: readonly Recipient[] };
  readonly complaint?: { readonly complainedRecipients?: readonly Recipient[] };
}

export type Rejection = { readonly email: string; readonly reason: 'bounced' | 'complained' };

/**
 * Addresses to delete from an SES event (configuration set -> SNS -> SQS): permanent bounces and complaints only. A
 * transient bounce (full mailbox) keeps the entry.
 */
export const rejectionsOf = (body: string): Rejection[] => {
  const envelope = JSON.parse(body) as { Message?: string };
  const event = (typeof envelope.Message === 'string' ? JSON.parse(envelope.Message) : envelope) as SesEvent;
  const type = event.eventType ?? event.notificationType;
  const addresses = (recipients: readonly Recipient[] | undefined) =>
    (recipients ?? []).flatMap((r) => (typeof r.emailAddress === 'string' ? [r.emailAddress] : []));
  if (type === 'Bounce' && event.bounce?.bounceType === 'Permanent') {
    return addresses(event.bounce.bouncedRecipients).map((email) => ({ email, reason: 'bounced' as const }));
  }
  if (type === 'Complaint') return addresses(event.complaint?.complainedRecipients).map((email) => ({ email, reason: 'complained' as const }));
  return [];
};

/** SQS input adapter of the SES bounces and complaints (ADR-0037 §2): same effect as leaving, `actortype = system`. */
export const createSesNotificationHandler =
  (remove: (cmd: Rejection & { meta: EventMetadata }) => Promise<LeaveOutcome>, worker: Worker) =>
  async (event: SqsEventLike): Promise<SqsBatchResponseLike> => {
    const failures: Array<{ itemIdentifier: string }> = [];
    for (const record of event.Records) {
      const log = worker.log.child({ operation: 'ses-notification', message_id: record.messageId });
      try {
        const outcomes: LeaveOutcome[] = [];
        for (const rejection of rejectionsOf(record.body)) {
          const correlationId = ulid();
          outcomes.push(await remove({ ...rejection, meta: { correlationId, causationId: record.messageId, actorType: 'system' } }));
        }
        // Never the address: only how many entries were removed.
        log.info({ outcome: 'ok', removed: outcomes.filter((o) => o === 'removed').length }, 'ses notification processed');
      } catch (error) {
        log.error({ outcome: 'error', error_code: error instanceof Error ? error.name : 'unknown' }, 'ses notification failed');
        worker.metrics.count('ProjectionFailed', { projection: 'ses-notification' });
        worker.totals.count('EventFailed');
        failures.push({ itemIdentifier: record.messageId });
      }
    }
    return { batchItemFailures: failures };
  };
