import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { DUE_REMINDERS_PK, familyPk } from '@mfp/servico-tarefas-e-calendario-shared';
import type { DocumentClientLike } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';
import type { PlanRef, ReminderPlans } from '../../../ports/reminder-plans.ts';

type Item = Record<string, unknown>;

/** Plans of reminders in the `-write` table: by family and, in the partition `REMINDERS`, by time (`layout.ts`). */
export class DynamoReminderPlans implements ReminderPlans {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, writeTable: string) {
    this.#client = client;
    this.#table = writeTable;
  }

  async due(now: Date): Promise<PlanRef[]> {
    const items = await this.#query(DUE_REMINDERS_PK, 'SK < :to', { ':to': now.toISOString() });
    return items.map(({ familyId, planId }) => ({ familyId: String(familyId), planId: String(planId) }));
  }

  async waiting(familyId: string): Promise<string[]> {
    const items = await this.#query(familyPk(familyId), 'begins_with(SK, :from)', { ':from': 'REMINDERS#' });
    return items.filter(({ nextAt }) => nextAt !== null).map(({ id }) => String(id));
  }

  async #query(pk: string, condition: string, values: Item): Promise<Item[]> {
    const items: Item[] = [];
    let start: Item | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: `PK = :pk AND ${condition}`,
          ExpressionAttributeValues: { ':pk': pk, ...values },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Item } | undefined;
      items.push(...(out?.Items ?? []));
      start = out?.LastEvaluatedKey;
    } while (start);
    return items;
  }
}
