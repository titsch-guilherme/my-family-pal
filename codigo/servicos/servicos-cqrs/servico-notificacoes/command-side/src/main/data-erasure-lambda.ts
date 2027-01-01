import { dataErasureLambda } from '@mfp/service-kit/data-erasure';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.FamilyDeleted.*`) -> the reminders and the members of the family leave the table (RNF-PRIV-006).
export const handler = await dataErasureLambda(SERVICE_NAME, ({ TABLE_NAME }) => {
  if (!TABLE_NAME) throw new Error('TABLE_NAME is required by the data erasure.');
  return { tables: [TABLE_NAME], directoryTable: TABLE_NAME };
});
