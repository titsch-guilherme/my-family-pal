import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { deleteItems } from '@mfp/service-kit/data-erasure';
import { DUE_REMINDERS_PK, dueReminderSk, familyPk, type ReminderPlan } from '@mfp/servico-tarefas-e-calendario-shared';
import { DynamoExternalCopy, type DocumentClientLike } from '@mfp/servico-tarefas-e-calendario-shared/dynamodb';

/** The connections are what leads to the access to give back. */
const TO_GIVE_BACK = ['CONNECTION', 'CREDENTIAL'];

/**
 * What a deleted family has outside its partition: the copies of its connected calendars, in the read table, and the next
 * times of its reminders, in the write one. Answers the connections while one of them still has its token or link: the
 * calendar sync, which the same event reaches first, has to give the access back to Google (RF-TAR-AGENDA-006).
 */
export const eraseOutsidePartition =
  (client: DocumentClientLike, writeTable: string, readTable: string) =>
  async (familyId: string): Promise<ReadonlyArray<string>> => {
    const documents = async <T>(kind: string): Promise<T[]> => {
      const items: T[] = [];
      let start: Record<string, unknown> | undefined;
      do {
        const page = (await client.send(
          new QueryCommand({
            TableName: writeTable,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :kind)',
            ExpressionAttributeValues: { ':pk': familyPk(familyId), ':kind': `${kind}#` },
            ConsistentRead: true,
            ...(start ? { ExclusiveStartKey: start } : {}),
          }),
        )) as { Items?: T[]; LastEvaluatedKey?: Record<string, unknown> };
        items.push(...(page.Items ?? []));
        start = page.LastEvaluatedKey;
      } while (start);
      return items;
    };
    const copy = new DynamoExternalCopy(client, readTable);
    for (const { calendarId } of await copy.statuses(familyId)) await copy.forget({ familyId, calendarId });
    const due = (await documents<ReminderPlan>('REMINDERS')).flatMap((plan) => dueReminderSk(plan) ?? []);
    await deleteItems(client, writeTable, due.map((SK) => ({ PK: DUE_REMINDERS_PK, SK })));
    const credentials = await documents<{ readonly cipher: string | null }>('CREDENTIAL');
    return credentials.some(({ cipher }) => cipher !== null) ? TO_GIVE_BACK : [];
  };
