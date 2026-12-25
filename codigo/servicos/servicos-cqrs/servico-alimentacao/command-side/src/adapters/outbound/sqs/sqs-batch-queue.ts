import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import type { BatchQueue, BatchStep } from '../../../ports/catalog-batches.ts';

export class SqsBatchQueue implements BatchQueue {
  readonly #client: Pick<SQSClient, 'send'>;
  readonly #url: string;

  constructor(url: string, client: Pick<SQSClient, 'send'> = new SQSClient({})) {
    this.#client = client;
    this.#url = url;
  }

  async send(step: BatchStep): Promise<void> {
    await this.#client.send(new SendMessageCommand({ QueueUrl: this.#url, MessageBody: JSON.stringify(step) }));
  }
}
