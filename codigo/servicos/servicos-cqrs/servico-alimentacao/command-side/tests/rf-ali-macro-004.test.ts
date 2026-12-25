import { describe, expect, it } from 'vitest';
import { grams, historyOf, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, generate, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

describe('RF-ALI-MACRO-004 Alterar meta de macros', () => {
  it('[RF-ALI-MACRO-004] C01 Alteração', async () => {
    const h = await makeHarness();
    const body = (p: number) => ({ familyId: FAMILY, memberId: MEMBERS.guilherme, targets: grams(p, 300, 70) });
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', body(160));
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', body(170));
    expect(targetsOf(h, MEMBERS.guilherme)).toMatchObject({ proteinG: 170 });
    expect(h.store.records.get(`${FAMILY}#targets#${MEMBERS.guilherme}`)?.version).toBe(2);
    expect(historyOf(h, MEMBERS.guilherme)).toHaveLength(2);
  });

  it('[RF-ALI-MACRO-004] C01 Alteração: o rascunho mostra a cobertura da meta nova e o aprovado mantém a da aprovação', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    await generate(h, NEXT_WEEK);
    const [approved, draft] = [menuOf(h)!, menuOf(h, NEXT_WEEK)!];
    const protein = (menu: Record<string, any>, memberId: string) => menu.coverage.filter((c: any) => c.memberId === memberId).map((c: any) => c.percent.protein);

    // Half the target of protein: the same dishes cover twice as much of it.
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 60, carbsG: 200, fatG: 60 });
    const after = menuOf(h, NEXT_WEEK)!;
    protein(draft, MEMBERS.marina).forEach((before: number, i: number) => expect(Math.abs(protein(after, MEMBERS.marina)[i] - before * 2)).toBeLessThanOrEqual(1));
    expect(protein(after, MEMBERS.guilherme)).toEqual(protein(draft, MEMBERS.guilherme));
    expect(after.warnings.some((w: string) => w.startsWith(`coverage:${MEMBERS.marina}:`) && w.includes(':protein:'))).toBe(true);
    expect(after.meals).toEqual(draft.meals);
    expect(after.version).toBe(draft.version + 1);
    expect(menuOf(h)).toEqual(approved);
  });

  it('[RF-ALI-MACRO-004] a primeira meta tira do rascunho o aviso de que ninguém tem meta, e remover a última o traz de volta', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await generate(h);
    expect(menuOf(h)!).toMatchObject({ coverage: [] });
    expect(menuOf(h)!.warnings).toContain('no-targets');
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 120, carbsG: null, fatG: null });
    expect(menuOf(h)!.warnings).not.toContain('no-targets');
    expect(menuOf(h)!.coverage).toHaveLength(7);
    await h.ok(PEOPLE.marina, 'DeleteMemberMacroTargets', { familyId: FAMILY, memberId: MEMBERS.marina });
    expect(menuOf(h)!).toMatchObject({ coverage: [] });
    expect(menuOf(h)!.warnings).toContain('no-targets');
  });

  it('[RF-ALI-MACRO-004] o rascunho de uma semana que já acabou não muda', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    await generate(h);
    const draft = menuOf(h, WEEK)!;
    h.store.records.set(`${FAMILY}#menu#2026-11-30`, { familyId: FAMILY, kind: 'menu', id: '2026-11-30', version: 1, data: { ...draft, weekStart: '2026-11-30' } });
    const past = structuredClone(menuOf(h, '2026-11-30'));
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 60, carbsG: 200, fatG: 60 });
    expect(menuOf(h, '2026-11-30')).toEqual(past);
  });
});
