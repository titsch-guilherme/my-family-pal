// Lambda entry of the daily purge of E2E test accounts (RN-IDF-TESTE-011), invoked by an EventBridge schedule that
// only exists where the capability exists. Without the capability (prod, or a wrong deploy) it does nothing.
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

const container = await createContainer(loadConfig(process.env));

export const handler = async (): Promise<{ listed: number; deleted: number; failed: number }> => {
  if (!container.testAccounts) return { listed: 0, deleted: 0, failed: 0 };
  const result = await container.testAccounts.purge();
  console.log(JSON.stringify({ level: result.failed > 0 ? 'warn' : 'info', msg: 'test accounts purged', ...result }));
  return result;
};
