import { dataExportLambda, familyRecords } from '@mfp/service-kit/data-export/aws';
import { SERVICE_NAME } from '../service-info.ts';

// Part of this service in the copy of the data a person asked for: SQS (rule `mfp.family.UserDataExportRequested.*`) -> bucket
// of the exports (RF-BKO-ACAO-007). Its role only reads the tables. `OPEN` and
// `SHOWN` are copies of a task or a mark that is already there.
export const handler = await dataExportLambda('planner', SERVICE_NAME, ({ TABLE_NAME, READ_TABLE_NAME }) => {
  if (!TABLE_NAME || !READ_TABLE_NAME) throw new Error('TABLE_NAME and READ_TABLE_NAME are required by the data export.');
  return familyRecords({ recordTable: TABLE_NAME, directoryTable: READ_TABLE_NAME, ignore: ['OPEN', 'SHOWN'] });
});
