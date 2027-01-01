import { dataErasureLambda, isOfMember, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`, `MemberLeft.*` and `MemberRemoved.*`) -> everything of the family, or of whoever is
// no longer in it, leaves both tables (RNF-PRIV-006). A document here is of one member or, like an exercise, of the family.
export const handler = await dataErasureLambda(SERVICE_NAME, (variables) => ({
  ...writeAndReadTables(variables),
  withoutMember: (item, memberId) => (isOfMember(item, memberId) ? undefined : item),
}));
