// Lambda entry of the daily purge of password accounts that never confirmed their e-mail within 7 days
// (RN-IDF-SENHA-005, cr01 IDF-014), invoked by an EventBridge schedule in every environment. The purge never signs, so
// it does not read the signing key.
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

const container = await createContainer(loadConfig(await resolveSecretVariables(process.env)));

export const handler = async (): Promise<{ listed: number; deleted: number; failed: number }> => {
  const result = await container.passwordSignIn.purgeUnconfirmed();
  console.log(JSON.stringify({ level: result.failed > 0 ? 'warn' : 'info', msg: 'unconfirmed password accounts purged', ...result }));
  return result;
};
