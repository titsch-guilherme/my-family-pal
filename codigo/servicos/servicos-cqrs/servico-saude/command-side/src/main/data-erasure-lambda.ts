import { dataErasureLambda, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { withoutMember } from '../application/member-erasure.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`, `MemberLeft.*` and `MemberRemoved.*`) -> everything of the family, or of whoever is
// no longer in it, leaves both tables (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, (variables) => ({
  ...writeAndReadTables(variables),
  withoutMember,
}));
