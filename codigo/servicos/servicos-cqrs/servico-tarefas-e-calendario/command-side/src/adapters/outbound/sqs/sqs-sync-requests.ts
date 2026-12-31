import { SendMessageBatchCommand, SQSClient } from '@aws-sdk/client-sqs';
import { randomUUID } from 'node:crypto';
import type { SyncRequests } from '../../../ports/calendar-source.ts';
import { syncMessage } from './sync-message.ts';

const BATCH = 10;

/** Queue of the calendar synchronization, the same one the events of the bus arrive at. */
export class SqsSyncRequests implements SyncRequests {
  readonly #url: string;
  readonly #client: Pick<SQSClient, 'send'>;

  constructor(url: string, client: Pick<SQSClient, 'send'> = new SQSClient({})) {
    this.#url = url;
    this.#client = client;
  }

  async request(familyId: string, calendarIds: ReadonlyArray<string>, reason: 'asked' | 'due'): Promise<void> {
    for (let i = 0; i < calendarIds.length; i += BATCH) {
      const Entries = calendarIds.slice(i, i + BATCH).map((calendarId, n) => ({ Id: String(n), MessageBody: JSON.stringify(syncMessage(randomUUID(), familyId, calendarId, reason, new Date())) }));
      const out = await this.#client.send(new SendMessageBatchCommand({ QueueUrl: this.#url, Entries }));
      if ((out.Failed ?? []).length > 0) throw new Error('SQS refused part of the calendar sync requests.');
    }
  }
}
