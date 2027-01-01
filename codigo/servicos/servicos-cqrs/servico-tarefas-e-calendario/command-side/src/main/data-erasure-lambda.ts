import { dataErasureLambda, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { eraseOutsidePartition } from '../adapters/outbound/dynamodb/outside-partition.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`) -> everything of the family leaves both tables (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, (variables, client) => {
  const { tables, directoryTable } = writeAndReadTables(variables);
  return { tables, directoryTable, before: eraseOutsidePartition(client, variables.TABLE_NAME as string, directoryTable) };
});
