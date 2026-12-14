import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, generate, menuOf, seedRecipes } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-006 Gerar de novo, substituindo o cardápio existente', () => {
  it('[RF-ALI-CARDAPIO-006] C01 Substituição com confirmação', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    const first = (await generate(h)).body.result.menuId;
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: first });
    // Without the confirmation the service refuses (the client shows the replacement warning first).
    const refused = await generate(h);
    expect(refused.status).toBe(409);
    expect(refused.body.code).toBe('menu-exists');
    const second = await generate(h, WEEK, { replaceExisting: true });
    expect(second.status).toBe(200);
    expect(menuOf(h)).toMatchObject({ menuId: second.body.result.menuId, status: 'draft', version: 3 });
    expect(second.body.result.menuId).not.toBe(first);
    expect(h.store.outbox.at(-1)!.data).toMatchObject({ replaced: true });
  });

  it('[RF-ALI-CARDAPIO-006] C02 Cancelar', async () => {
    // Cancelling is not sending the command: the current menu stays as it was.
    const h = await makeHarness();
    await seedRecipes(h);
    const { menuId } = (await generate(h)).body.result;
    expect((await generate(h)).status).toBe(409);
    expect(menuOf(h)!.menuId).toBe(menuId);
  });
});
