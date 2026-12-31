import { SQSClient } from '@aws-sdk/client-sqs';
import { randomUUID } from 'node:crypto';
import type { PlanRef, PlanRequests } from '../../../ports/reminder-plans.ts';
import { planMessage } from './plan-message.ts';
import { sendAll } from './send-all.ts';

/** Queue of the reminders, the same one the events of the bus arrive at. */
export class SqsPlanRequests implements PlanRequests {
  readonly #url: string;
  readonly #client: Pick<SQSClient, 'send'>;

  constructor(url: string, client: Pick<SQSClient, 'send'> = new SQSClient({})) {
    this.#url = url;
    this.#client = client;
  }

  request(refs: ReadonlyArray<PlanRef>): Promise<void> {
    return sendAll(this.#client, this.#url, refs.map((ref) => planMessage(randomUUID(), ref, new Date())));
  }
}
