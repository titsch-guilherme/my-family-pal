import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const guideOf = (h: Awaited<ReturnType<typeof makeHarness>>, memberId: string) => h.store.records.get(`${FAMILY}#guide#${memberId}#menu`);

describe('RF-ALI-CARDAPIO-013 Guia de primeiro uso do cardápio', () => {
  it('[RF-ALI-CARDAPIO-013] C06 Dispensar o guia', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'DismissMenuSetupGuide', { familyId: FAMILY });
    // Only for the member who dismissed it (RN-ALI-CARDAPIO-014): Marina keeps the guide.
    expect(guideOf(h, MEMBERS.guilherme)?.data).toEqual({ memberId: MEMBERS.guilherme, guide: 'menu', dismissedAt: '2026-12-08T12:00:00.000Z' });
    expect(guideOf(h, MEMBERS.marina)).toBeUndefined();
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.MenuSetupGuideDismissed.v1', data: { memberId: MEMBERS.guilherme } });
    // Dismissing again changes nothing.
    const events = h.store.outbox.length;
    await h.ok(PEOPLE.guilherme, 'DismissMenuSetupGuide', { familyId: FAMILY });
    expect(h.store.outbox.length).toBe(events);
    // The guide is for adults: a dependent cannot dismiss it.
    expect((await h.send(PEOPLE.lia, 'DismissMenuSetupGuide', { familyId: FAMILY })).status).toBe(403);
  });
});
