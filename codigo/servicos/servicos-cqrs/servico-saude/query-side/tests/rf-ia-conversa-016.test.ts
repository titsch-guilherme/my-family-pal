// What the cards of the assistant read of a member with no plan and no measure.
import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IA-CONVERSA-016 Cartões de visualização', () => {
  it('[RF-IA-CONVERSA-016] C07 Sem dados', async () => {
    const h = await makeHarness();
    expect(await h.ok(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' })).toMatchObject({ active: null, next: null });
    expect(await h.ok(PEOPLE.guilherme, 'GetProgressHistory', { memberId: 'guilherme', measureId: 'body-weight' })).toMatchObject({ items: [] });
  });
});
