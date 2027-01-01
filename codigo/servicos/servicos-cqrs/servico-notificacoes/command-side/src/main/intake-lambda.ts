import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createIntakeConsumer, workerOf } from '../adapters/inbound/sqs/consumers.ts';
import { loadConfig } from './config.ts';
import { composeIntake } from './container.ts';

// Lambda of the events (SQS): who has an account in each family, and the reminders to schedule (ADR-0089).
const config = loadConfig(await resolveSecretVariables(process.env));

export const handler = createIntakeConsumer(await composeIntake(config), workerOf('intake', config));
