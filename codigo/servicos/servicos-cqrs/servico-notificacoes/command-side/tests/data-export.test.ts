import { expect, it } from 'vitest';
import { exportNotifications } from '../src/application/data-export.ts';
import { setup } from './helpers.ts';

it('[RF-BKO-ACAO-007] the copy of the data of a person has their choices and devices, without the token', async () => {
  const t = await setup();
  await t.device('guilherme', 'phone-0001');
  await t.device('jessica', 'phone-0002');
  await t.run('UpdateReminderPreferences', 'guilherme', { chores: false });
  const copy = await exportNotifications(t.accounts)({ userId: 'U-guilherme', familyId: undefined });
  expect(copy).toMatchObject({ choices: { chores: false, events: true, hideDetails: false }, devices: [{ deviceId: 'phone-0001' }] });
  expect(JSON.stringify(copy)).not.toMatch(/token|phone-0002/i);
});
