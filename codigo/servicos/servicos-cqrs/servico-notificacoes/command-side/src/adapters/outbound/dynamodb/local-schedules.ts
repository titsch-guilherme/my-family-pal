import { DeleteCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { readAll, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import type { Delivery, DeliveryQueue, Schedules } from '../../../ports/delivery.ts';

const PK = 'LOCAL-SCHEDULE';
const keyOf = ({ familyId, reminderId, fireAt }: Delivery) => ({ PK, SK: `${fireAt}#${familyId}#${reminderId}` });

/** In place of the EventBridge Scheduler in the local environment, which has none: only `*-local.ts` uses it. */
export class LocalSchedules implements Schedules {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async schedule(delivery: Delivery): Promise<void> {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { ...keyOf(delivery), delivery } }));
  }

  async unschedule(delivery: Delivery): Promise<void> {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: keyOf(delivery) }));
  }

  /** Queues what is due, and says how much. */
  async sweep(queue: DeliveryQueue, now: Date): Promise<number> {
    const due = (await readAll<{ delivery: Delivery }>(this.#client, this.#table, PK)).filter(({ delivery }) => Date.parse(delivery.fireAt) <= now.getTime());
    for (const { delivery } of due) {
      await queue.send(delivery, 0);
      await this.unschedule(delivery);
    }
    return due.length;
  }
}
