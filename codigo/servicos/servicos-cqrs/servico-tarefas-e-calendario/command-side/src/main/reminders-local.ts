import { assertLocalEnv, createLocalFieldCipher } from '@mfp/service-kit/local';
import { createRemindersEntry } from '../adapters/inbound/sqs/reminders-handler.ts';
import { loadConfig } from './config.ts';
import { composeReminders } from './reminders.ts';

// The reminders in the local environment (codigo/ambiente-local): the same handler, with the local key.
const config = loadConfig(process.env);
assertLocalEnv(config.env);

export const handler = createRemindersEntry(await composeReminders(config, { cipher: createLocalFieldCipher(process.env.REMINDER_LOCAL_KEY as string) }), config);
