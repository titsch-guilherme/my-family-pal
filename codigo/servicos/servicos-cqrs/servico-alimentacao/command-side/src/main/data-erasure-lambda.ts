import { dataErasureLambda, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { shoppingAfterErasure } from '../adapters/outbound/dynamodb/shopping-after-erasure.ts';
import { withoutMember } from '../application/member-erasure.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`, `MemberLeft.*` and `MemberRemoved.*`) -> everything of the family, or of whoever is
// no longer in it, leaves both tables (RNF-PRIV-006), and the shopping list follows the menus without them.
export const handler = await dataErasureLambda(SERVICE_NAME, (variables, client) => {
  const { tables, directoryTable } = writeAndReadTables(variables);
  return { tables, directoryTable, withoutMember, afterMember: shoppingAfterErasure(client, variables.TABLE_NAME as string, directoryTable) };
});
