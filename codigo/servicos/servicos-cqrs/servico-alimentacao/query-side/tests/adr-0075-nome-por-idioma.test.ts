// ADR-0075 option D: the base items carry a pt-BR name (machine translation); SearchFoods and GetFood answer in the
// `locale` asked (as GetExercise), and a family food keeps its single name. RF-ALI-ALIMENTO-001 (search) and -003 (detail).
import { describe, expect, it } from 'vitest';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { BaseFoodView } from '../src/domain/food-view.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { seedFavorite } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, familyFood, makeHarness } from './helpers.ts';

type Page = { items: Array<{ foodId: string; source: string; name: string }> };

const egg: BaseFoodView = {
  ...seedBaseFoods()[0]!,
  foodId: 'usda-171287',
  name: 'Egg, whole, raw, fresh',
  names: { 'pt-BR': 'Ovo, inteiro, cru, fresco' },
  active: true,
};
const harness = () => makeHarness([familyFood({ foodId: 'F-OVO', name: 'Ovo caipira da feira' })], new MemoryBaseCatalog([egg]));

describe('ADR-0075 nome do catálogo base no idioma do app (RF-ALI-ALIMENTO-001, RF-ALI-ALIMENTO-003)', () => {
  it('[RF-ALI-ALIMENTO-001] pt-BR: a busca acha pelo nome traduzido e responde com ele; o da família fica como está', async () => {
    const h = await harness();
    const { status, body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'ovo', locale: 'pt-BR' });
    expect(status).toBe(200);
    expect(body.items.map((i) => [i.source, i.name])).toEqual([
      ['family', 'Ovo caipira da feira'],
      ['base', 'Ovo, inteiro, cru, fresco'],
    ]);
  });

  it('[RF-ALI-ALIMENTO-001] en-US ou sem locale: o nome do USDA, como antes', async () => {
    const h = await harness();
    for (const params of [{ text: 'egg', locale: 'en-US' }, { text: 'egg' }]) {
      const { body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', params);
      expect(body.items.map((i) => i.name)).toEqual(['Egg, whole, raw, fresh']);
    }
  });

  it('[RF-ALI-ALIMENTO-003] o detalhe traz o nome no locale pedido', async () => {
    const h = await harness();
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: egg.foodId, locale: 'pt-BR' })).body.name).toBe('Ovo, inteiro, cru, fresco');
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: egg.foodId, locale: 'en-US' })).body.name).toBe('Egg, whole, raw, fresh');
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: egg.foodId })).body.name).toBe('Egg, whole, raw, fresh');
  });

  it('[RF-ALI-ALIMENTO-001] locale fora da lista é recusado pelo contrato', async () => {
    const h = await harness();
    expect((await h.get(PEOPLE.marina, 'SearchFoods', { text: 'ovo', locale: 'fr-FR' })).status).toBe(400);
  });

  it('[RF-ALI-DIARIO-009] favoritos: o item do catálogo base no locale pedido; o da família fica como está', async () => {
    const h = await harness();
    await seedFavorite(h.views, MEMBERS.marina, egg.foodId);
    await seedFavorite(h.views, MEMBERS.marina, 'F-OVO');
    const names = async (params: Record<string, string>) => {
      const { body } = await h.get<{ favorites: Array<{ name: string }> }>(PEOPLE.marina, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.marina, ...params });
      return body.favorites.map((f) => f.name).sort();
    };
    expect(await names({ locale: 'pt-BR' })).toEqual(['Ovo caipira da feira', 'Ovo, inteiro, cru, fresco']);
    expect(await names({ locale: 'en-US' })).toEqual(['Egg, whole, raw, fresh', 'Ovo caipira da feira']);
    expect(await names({})).toEqual(['Egg, whole, raw, fresh', 'Ovo caipira da feira']);
  });
});
