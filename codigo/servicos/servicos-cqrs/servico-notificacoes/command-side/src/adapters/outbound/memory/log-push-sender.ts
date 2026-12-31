import type { PushSender } from '../../../ports/delivery.ts';

/** Local environment: says what would go out, with the synthetic data of the seed, and nothing leaves the machine. */
export const logPushSender: PushSender = {
  send: async ({ deviceId, platform }, notification) => {
    console.log(JSON.stringify({ level: 'INFO', message: 'local push', deviceId, platform, notification }));
    return { outcome: 'accepted' };
  },
};
