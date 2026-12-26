import { describe, expect, it } from 'vitest';
import { copyName } from '../src/domain/food.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const IOGURTE = 'alimento-iogurte-natural-integral';

describe('RF-ALI-ALIMENTO-004 Adicionar alimento do catálogo base ao catálogo da família', () => {
  it('[RF-ALI-ALIMENTO-004] C01 Adicionar', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    expect(h.food(foodId)).toMatchObject({ name: 'Iogurte natural integral', fromBaseFoodId: IOGURTE, verified: true, defaultMeasureId: 'medida-pote', per100: { kcal: 61 } });
    expect(h.eventTypes()).toEqual(['FoodCreated']);
  });

  it('[RF-ALI-ALIMENTO-004] C02 Já adicionado', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    const again = await h.send(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    expect(again.status).toBe(409);
    expect(again.body.code).toBe('already-in-family');
  });

  it('[RF-ALI-ALIMENTO-004] C03 Porção inválida', async () => {
    const h = await makeHarness();
    const zero = await h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, defaultMeasure: { kind: 'serving', baseAmount: 0 } });
    expect([400, 422]).toContain(zero.status);
    expect(h.store.records.size).toBe(0);
    const ok = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, defaultMeasure: { kind: 'serving', baseAmount: 200 } });
    expect(h.food(ok.foodId)).toMatchObject({ measures: [{ kind: 'serving', baseAmount: 200 }, {}, {}, {}] });
    // The apps type an amount only when a measure is added to the food of the family (DEC-1955).
    for (const baseAmount of [0, -5]) {
      const refused = await h.send(PEOPLE.marina, 'AddFoodMeasure', { familyId: FAMILY, foodId: ok.foodId, measure: { kind: 'slice', baseAmount } });
      expect([400, 422]).toContain(refused.status);
    }
    expect(h.food(ok.foodId)?.measures).toHaveLength(4);
  });

  it('[RF-ALI-ALIMENTO-004] nome do catálogo base acima de 80 caracteres: a cópia perde as partes do meio e pode ser salva', async () => {
    const long = 'Carne bovina, acém, bife sob a raquete, sem osso, carne e gordura, sem gordura externa, classe select, braseada';
    const h = await makeHarness(seedBaseFoods().map((f) => (f.foodId === IOGURTE ? { ...f, names: { 'pt-BR': long } } : f)));
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, locale: 'pt-BR' });
    const name = 'Carne bovina, acém, bife sob a raquete, sem osso, carne e gordura, braseada';
    expect(h.food(foodId)).toMatchObject({ name, verified: true });
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId, name });
    expect(h.food(foodId)).toMatchObject({ name, verified: true });
  });

  it('[RF-ALI-ALIMENTO-004] nome longo: a cópia perde primeiro a classe e a gordura aparada, e mantém o que muda os valores', () => {
    expect(copyName('Beef, chuck eye roast, boneless, separable lean only, trimmed to 0" fat, all grades, cooked, roasted')).toBe(
      'Beef, chuck eye roast, boneless, separable lean only, cooked, roasted',
    );
    const pork = (cut: string) => `Carne suína, fresca, lombo, raquete (bisteca ou assado), com osso, ${cut}, crua`;
    expect(copyName(pork('só a parte magra'))).toBe('Carne suína, fresca, lombo, raquete (bisteca ou assado), só a parte magra, crua');
    expect(copyName(pork('carne e gordura'))).toBe('Carne suína, fresca, lombo, raquete (bisteca ou assado), carne e gordura, crua');
    // The second part is the food when the first one is only its group.
    expect(copyName('Bebidas, bebida de suco tipo ponche de frutas, concentrado congelado, preparada com água')).toBe(
      'Bebidas, bebida de suco tipo ponche de frutas, preparada com água',
    );
    expect(copyName('Biscoitos salgados de água e sal (saltines), com pouco sal (inclui oyster, soda, para sopa)')).toBe(
      'Biscoitos salgados de água e sal (saltines), com pouco sal',
    );
  });

  it('dependente não altera o catálogo; item inexistente responde 404', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.lia, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE })).status).toBe(403);
    const missing = await h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'nada' });
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('base-food-not-found');
  });
});

describe('RF-ALI-ALIMENTO-004 concorrência (RN-ALI-ALIMENTO-003)', () => {
  it('[RF-ALI-ALIMENTO-004] C02 Já adicionado: dois pedidos ao mesmo tempo criam uma só cópia', async () => {
    const h = await makeHarness();
    const [a, b] = await Promise.all([
      h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE }),
      h.send(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE }),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    expect([a, b].find((r) => r.status === 409)?.body.code).toBe('already-in-family');
    expect(h.eventTypes()).toEqual(['FoodCreated']);
  });

  it('excluir a cópia libera o item base para ser adicionado de novo', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    await h.ok(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
  });
});

describe('selo do item copiado (RN-ALI-ALIMENTO-017)', () => {
  it('adicionar medida ou mudar alérgenos conta como edição e tira o selo', async () => {
    const h = await makeHarness();
    const a = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    await h.ok(PEOPLE.marina, 'SetFoodAllergens', { familyId: FAMILY, foodId: a.foodId, allergens: ['milk', 'soy'] });
    expect(h.food(a.foodId)).toMatchObject({ verified: false });
  });
});
