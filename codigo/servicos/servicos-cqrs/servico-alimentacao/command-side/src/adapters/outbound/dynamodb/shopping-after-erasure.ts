import { isDeepStrictEqual } from 'node:util';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import type { WeeklyMenu } from '../../../domain/menu.ts';
import { LIST_ID, followMenus, type ShoppingList } from '../../../domain/shopping.ts';
import { DynamoWriteStore, recordKey } from './dynamo-write-store.ts';
import type { DocumentClientLike } from './document-client.ts';

const conditionFailed = (error: unknown) => error instanceof Error && error.name === 'ConditionalCheckFailedException';

/**
 * The shopping list no longer asks for the portions of a member taken out of the approved menus (RN-ALI-COMPRAS-007).
 * No event goes out, as with the menus, so the copy of the read table is written here too.
 */
export const shoppingAfterErasure =
  (client: DocumentClientLike, writeTable: string, readTable: string, now: () => Date = () => new Date()) =>
  async (familyId: string): Promise<void> => {
    const store = new DynamoWriteStore(client, writeTable);
    // The list first: a command that changes a menu changes it too, so the version tells if the menus read are still these.
    const [stored] = await store.list<ShoppingList>(familyId, 'shopping', LIST_ID);
    if (!stored) return;
    const menus = await store.list<WeeklyMenu>(familyId, 'menu');
    const followed = followMenus(stored.data, menus.map((menu) => menu.data));
    // Not as text: DynamoDB does not keep the order of the attributes of a map.
    const changed = !isDeepStrictEqual(followed, stored.data);
    const version = stored.version + (changed ? 1 : 0);
    const data = changed ? { ...followed, updatedAt: now().toISOString(), version } : stored.data;
    const key = recordKey(familyId, 'shopping', LIST_ID);
    if (changed) {
      const Item = { ...key, entity: 'shopping', familyId, kind: 'shopping', id: LIST_ID, version, data };
      await client.send(new PutCommand({ TableName: writeTable, Item, ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': stored.version } }));
    }
    try {
      // Also when nothing changed: a try before this one may have stopped between the two tables.
      const Item = { ...key, entity: 'shopping', id: LIST_ID, version, data };
      await client.send(new PutCommand({ TableName: readTable, Item, ConditionExpression: 'attribute_not_exists(PK) OR version < :v', ExpressionAttributeValues: { ':v': version } }));
    } catch (error) {
      if (!conditionFailed(error)) throw error; // the copy is already this one, or a newer one
    }
  };
