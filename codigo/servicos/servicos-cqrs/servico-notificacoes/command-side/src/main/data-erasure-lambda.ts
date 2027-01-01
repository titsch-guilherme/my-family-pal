import { dataErasureLambda } from '@mfp/service-kit/data-erasure';
import { DynamoReminderStore } from '../adapters/outbound/dynamodb/dynamo-reminder-store.ts';
import { memberErasure } from '../application/member-erasure.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rules `mfp.family.FamilyDeleted.*`, `MemberLeft.*` and `MemberRemoved.*`) -> the reminders and the members of the
// family, or the reminders of who is no longer in it, leave the table (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, ({ TABLE_NAME }, client) => {
  if (!TABLE_NAME) throw new Error('TABLE_NAME is required by the data erasure.');
  return { tables: [TABLE_NAME], directoryTable: TABLE_NAME, ...memberErasure(new DynamoReminderStore(client, TABLE_NAME), () => new Date()) };
});
