import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import type { Delivery, DeliveryQueue } from '../../../ports/delivery.ts';
import { deliveryMessage } from './delivery-message.ts';

export class SqsDeliveryQueue implements DeliveryQueue {
  readonly #url: string;
  readonly #client: Pick<SQSClient, 'send'>;

  constructor(url: string, client: Pick<SQSClient, 'send'> = new SQSClient({})) {
    this.#url = url;
    this.#client = client;
  }

  async send(delivery: Delivery, delaySeconds: number): Promise<void> {
    await this.#client.send(new SendMessageCommand({ QueueUrl: this.#url, MessageBody: JSON.stringify(deliveryMessage(delivery)), DelaySeconds: delaySeconds }));
  }
}
