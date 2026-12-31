import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createRemindersEntry } from '../adapters/inbound/sqs/reminders-handler.ts';
import { loadConfig } from './config.ts';
import { composeReminders } from './reminders.ts';

// Lambda of the reminders (ADR-0089): asks for the next one of each chore and event.
const config = loadConfig(await resolveSecretVariables(process.env, ['PSEUDONYM_SECRET']));

export const handler = createRemindersEntry(await composeReminders(config), config);
