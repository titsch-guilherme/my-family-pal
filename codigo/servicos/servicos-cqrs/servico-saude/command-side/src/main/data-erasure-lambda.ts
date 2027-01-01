import { dataErasureLambda, writeAndReadTables } from '@mfp/service-kit/data-erasure';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`) -> everything of the family leaves both tables (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, writeAndReadTables);
