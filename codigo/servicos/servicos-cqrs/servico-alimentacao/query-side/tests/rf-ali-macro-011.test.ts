import { expect, it } from 'vitest';
import { kcalTarget, seedTargets, seedVersion } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

// The service's half of the scenario: after a change by hand, the last calculated value is still there to go back to.
it('[RF-ALI-MACRO-011] C02 Meta calculada: the last suggestion stays in the history after the calories change by hand', async () => {
  const h = await makeHarness();
  const suggested = (kcal: number) => ({ ...kcalTarget(kcal), origin: 'suggested' as const });
  await seedTargets(h.views, MEMBERS.marina, kcalTarget(2000), 3);
  await seedVersion(h.views, MEMBERS.marina, suggested(1900), '2026-12-01T10:00:00.000Z', MEMBERS.marina);
  await seedVersion(h.views, MEMBERS.marina, suggested(1800), '2026-12-03T10:00:00.000Z', MEMBERS.marina);
  await seedVersion(h.views, MEMBERS.marina, kcalTarget(2000), '2026-12-05T10:00:00.000Z', MEMBERS.marina);
  const { body } = await h.get<{ targets: { kcal: number }; history: Array<{ targets: { kcal: number; origin: string } }> }>(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina, includeHistory: 'true' });
  expect(body.targets.kcal).toBe(2000);
  expect(body.history.find((v) => v.targets.origin === 'suggested')?.targets.kcal).toBe(1800);
});
