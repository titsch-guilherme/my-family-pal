import { createConfirmationEmailHandler } from '../adapters/inbound/sqs/confirmation-email-handler.ts';
import { loadConfig } from './config.ts';
import { resolveSecrets } from './secrets.ts';
import { createContainer } from './container.ts';
import { workerFor } from './worker.ts';

// Lambda of the confirmation email reaction: SQS (rule `mfp.waitlist.WaitlistSignupRequested.*`) -> SES.
const config = loadConfig(await resolveSecrets(process.env));
const container = await createContainer(config);

export const handler = createConfirmationEmailHandler(container.handlers.sendConfirmation, workerFor(config, 'mailer'));
