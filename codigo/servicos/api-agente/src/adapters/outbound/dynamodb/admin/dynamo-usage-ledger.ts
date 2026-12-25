import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { REQUEST_CUTS } from '../../../../domain/limits.ts';
import { addCuts, type CutCounts, type FamilyMonth } from '../../../../domain/usage-report.ts';
import type { UsageLedger } from '../../../../ports/admin/usage-ledger.ts';
import type { DocumentClientLike } from '../document-client.ts';
import { BY_MONTH, CUTS_BY_DAY, FAMILY_PREFIX } from '../dynamo-usage-repository.ts';

type Item = Record<string, unknown> & { readonly PK: string };

const cutsOf = (item: Item): CutCounts => Object.fromEntries(REQUEST_CUTS.flatMap((cut) => (typeof item[cut] === 'number' ? [[cut, item[cut]]] : [])));

/** Reads what `DynamoUsageRepository` counts, through the index of the months, where no conversation is. */
export class DynamoUsageLedger implements UsageLedger {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async families(month: string, familyId?: string): Promise<readonly FamilyMonth[]> {
    const items = await this.#all({
      IndexName: BY_MONTH,
      KeyConditionExpression: familyId === undefined ? 'usageMonth = :month' : 'usageMonth = :month AND PK = :family',
      ExpressionAttributeValues: { ':month': month, ...(familyId === undefined ? {} : { ':family': `${FAMILY_PREFIX}${familyId}` }) },
    });
    return items.map((item) => ({
      familyId: item.PK.slice(FAMILY_PREFIX.length),
      familyName: item.familyName as string | undefined,
      microUsd: (item.microUsd as number | undefined) ?? 0,
      cuts: cutsOf(item),
    }));
  }

  async cutsSince(day: string): Promise<CutCounts> {
    const days = await this.#all({ ConsistentRead: true, KeyConditionExpression: 'PK = :pk AND SK >= :day', ExpressionAttributeValues: { ':pk': CUTS_BY_DAY, ':day': day } });
    return addCuts(days.map(cutsOf));
  }

  async #all(query: Pick<QueryCommand['input'], 'ConsistentRead' | 'IndexName' | 'KeyConditionExpression' | 'ExpressionAttributeValues'>): Promise<Item[]> {
    const items: Item[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({ TableName: this.#tableName, ...query, ...(start ? { ExclusiveStartKey: start } : {}) }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Record<string, unknown> };
      items.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start);
    return items;
  }
}
