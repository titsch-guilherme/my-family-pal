import { expect, it } from 'vitest';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

it('[RF-ALI-ALIMENTO-004] C02 Já adicionado: GetFood says that the family has a copy of the base item', async () => {
  const baseId = 'alimento-iogurte-natural-integral';
  const inFamily = async (h: Awaited<ReturnType<typeof makeHarness>>, foodId: string) => (await h.get(PEOPLE.marina, 'GetFood', { foodId })).body.inFamily;
  expect(await inFamily(await makeHarness(), baseId)).toBe(false);
  // A food of the family that is not a copy does not count.
  expect(await inFamily(await makeHarness([familyFood()]), baseId)).toBe(false);
  const copy = familyFood({ fromBaseFoodId: baseId });
  const h = await makeHarness([copy]);
  expect(await inFamily(h, baseId)).toBe(true);
  // Only the base item answers it.
  expect(await inFamily(h, copy.foodId)).toBeUndefined();
});
