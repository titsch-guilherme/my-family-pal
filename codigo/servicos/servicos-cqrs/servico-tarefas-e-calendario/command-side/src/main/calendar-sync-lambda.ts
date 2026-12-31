import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createCalendarSyncEntry } from '../adapters/inbound/sqs/calendar-sync-handler.ts';
import { loadConfig, SECRET_VARIABLES } from './config.ts';
import { createContainer } from './container.ts';

// Lambda of the connected calendars (ADR-0088). It opens addresses the family wrote, and reaches only the two tables of
// this service, its queue and its key (RNF-SEG-022).
const config = loadConfig(await resolveSecretVariables(process.env, SECRET_VARIABLES));
const { calendars } = await createContainer(config);

export const handler = createCalendarSyncEntry(calendars, config);
