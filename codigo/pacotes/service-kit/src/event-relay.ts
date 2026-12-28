// Fast path of the outbox (ADR-0019 §2): the command publishes its events on the bus itself, right after the
// transaction that stored them. The Pipe still delivers every one of them, in the order of the commits: this path may
// fail, and nothing is lost.
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import type { CloudEvent } from '@mfp/contracts';
import type { Metrics } from './metrics.ts';

export interface EventRelay {
  /** Never rejects: the change is already stored, and the command must not fail because of the notice of it. */
  publish(events: ReadonlyArray<CloudEvent>): Promise<void>;
}

/** What the relay needs from `EventBridgeClient`. */
export interface EventBridgeClientLike {
  send(command: PutEventsCommand, options: { readonly abortSignal: AbortSignal }): Promise<{ readonly FailedEntryCount?: number | undefined }>;
}

export interface EventRelayOptions {
  readonly bus: string;
  readonly metrics: Metrics;
  readonly client?: EventBridgeClientLike;
}

/**
 * Prefix of the `detail-type` of what comes by this path (`direct.mfp.family.MemberJoined.v1`). Only the consumers that ask
 * for it in their rule get the event before its turn, and twice; the others keep the single delivery of the Pipe.
 */
export const DIRECT = 'direct.';

/** Most entries a PutEvents takes. */
const BATCH = 10;
/** The person waits for this call, and the Pipe delivers the event anyway. */
const TIMEOUT_MS = 800;

export const createEventRelay = ({ bus, metrics, client = new EventBridgeClient({}) }: EventRelayOptions): EventRelay => ({
  async publish(events) {
    const entries = events.map((event) => ({ EventBusName: bus, Source: event.source, DetailType: `${DIRECT}${event.type}`, Detail: JSON.stringify(event) }));
    const abortSignal = AbortSignal.timeout(TIMEOUT_MS);
    for (let start = 0; start < entries.length; start += BATCH) {
      const batch = entries.slice(start, start + BATCH);
      try {
        const { FailedEntryCount: failed } = await client.send(new PutEventsCommand({ Entries: batch }), { abortSignal });
        if (failed) metrics.count('EventRelayFailed', { reason: 'refused' }, failed);
      } catch (error) {
        metrics.count('EventRelayFailed', { reason: error instanceof Error ? error.name : 'unknown' }, batch.length);
      }
    }
  },
});
