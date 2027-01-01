import { ulid } from '@mfp/service-kit';
import { dataErasureLambda, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { DynamoMemberDirectory, DynamoTaskRepository } from '../adapters/outbound/dynamodb/dynamo-task-repository.ts';
import { eraseOutsidePartition } from '../adapters/outbound/dynamodb/outside-partition.ts';
import { leaveShared, withoutMember } from '../application/member-erasure.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`, `MemberLeft` and `MemberRemoved`) -> everything of the family, or of the member,
// leaves both tables (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, (variables, client) => {
  const { tables, directoryTable } = writeAndReadTables(variables);
  const writeTable = variables.TABLE_NAME as string;
  return {
    tables,
    directoryTable,
    before: eraseOutsidePartition(client, writeTable, directoryTable),
    beforeMember: leaveShared({
      repo: new DynamoTaskRepository(client, writeTable),
      directory: new DynamoMemberDirectory(client, directoryTable),
      clock: { now: () => new Date() },
      ids: { next: () => ulid() },
    }),
    withoutMember,
  };
});
