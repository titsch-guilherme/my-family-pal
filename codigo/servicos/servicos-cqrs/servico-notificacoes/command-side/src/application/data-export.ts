import type { CollectPersonData } from '@mfp/service-kit/data-export';
import type { AccountStore } from '../ports/account-store.ts';

/**
 * Part of this service in the copy of the data a person asked for (RF-BKO-ACAO-007): the choices and the devices, without
 * the token that reaches each one. The reminders are of the tasks and events, which their own service exports.
 */
export const exportNotifications =
  (accounts: Pick<AccountStore, 'account'>): CollectPersonData =>
  async ({ userId }) => {
    const { choices, devices } = await accounts.account(userId);
    return { choices, devices: devices.map(({ deviceId, platform, locale, registeredAt }) => ({ deviceId, platform, locale, registeredAt })) };
  };
