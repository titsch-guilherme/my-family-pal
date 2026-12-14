// Lambda entry of the invite expiry sweep (CMD-ExpireInvite, RF-IDF-CONVITE-005; cr01 IDF-007), invoked by an
// EventBridge schedule in every environment.
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

const container = await createContainer(loadConfig(await resolveSecretVariables(process.env)));

export const handler = async (): Promise<{ found: number; expired: number; failed: number }> => {
  const result = await container.expireOverdueInvites();
  console.log(JSON.stringify({ level: result.failed > 0 ? 'warn' : 'info', msg: 'overdue invites expired', ...result }));
  // A failure is retried by the next run; the error makes it show in the function's error alarm meanwhile.
  if (result.failed > 0) throw new Error(`${result.failed} of ${result.found} overdue invites could not be expired.`);
  return result;
};
