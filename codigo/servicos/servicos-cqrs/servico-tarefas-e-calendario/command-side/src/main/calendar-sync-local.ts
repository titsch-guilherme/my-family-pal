import { createCalendarSyncEntry } from '../adapters/inbound/sqs/calendar-sync-handler.ts';
import { loadConfig } from './config.ts';
import { createLocalContainer } from './local.ts';

// The connected calendars in the local environment (codigo/ambiente-local): the same handler, with the local key.
const config = loadConfig(process.env);
const { calendars } = await createLocalContainer(config);

export const handler = createCalendarSyncEntry(calendars, config);
