import { SQSClient } from '@aws-sdk/client-sqs';
import { randomUUID } from 'node:crypto';
import type { SyncRequests } from '../../../ports/calendar-source.ts';
import { sendAll } from './send-all.ts';
import { syncMessage } from './sync-message.ts';

/** Queue of the calendar synchronization, the same one the events of the bus arrive at. */
export class SqsSyncRequests implements SyncRequests {
  readonly #url: string;
  readonly #client: Pick<SQSClient, 'send'>;

  constructor(url: string, client: Pick<SQSClient, 'send'> = new SQSClient({})) {
    this.#url = url;
    this.#client = client;
  }

  request(familyId: string, calendarIds: ReadonlyArray<string>, reason: 'asked' | 'due'): Promise<void> {
    return sendAll(this.#client, this.#url, calendarIds.map((calendarId) => syncMessage(randomUUID(), familyId, calendarId, reason, new Date())));
  }
}
