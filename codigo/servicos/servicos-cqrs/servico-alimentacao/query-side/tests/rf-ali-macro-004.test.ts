import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-MACRO-004 Alterar meta de macros', () => {
  it('[RF-ALI-MACRO-004] C02 Rascunho avisa que a meta mudou: o adulto vê o de todos e o dependente só o da própria meta', async () => {
    const h = await makeHarness();
    const [marina, lia] = [`targets-changed:${MEMBERS.marina}`, `targets-changed:${MEMBERS.lia}`];
    await seedMenu(h.views, exampleMenu({ status: 'draft', warnings: [marina, lia, 'repeated-recipes'] }));
    const warningsOf = async (who: (typeof PEOPLE)[keyof typeof PEOPLE]) => (await h.get<{ menu: { warnings: string[] } }>(who, 'GetWeeklyMenu', { weekStart: WEEK })).body.menu.warnings;
    expect(await warningsOf(PEOPLE.guilherme)).toEqual([marina, lia, 'repeated-recipes']);
    expect(await warningsOf(PEOPLE.lia)).toEqual([lia, 'repeated-recipes']);
  });
});
