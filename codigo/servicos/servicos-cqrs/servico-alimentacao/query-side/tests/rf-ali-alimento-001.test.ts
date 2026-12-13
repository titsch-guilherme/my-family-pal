import { describe, expect, it } from 'vitest';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

type Page = { items: Array<{ foodId: string; source: string; name: string }>; nextCursor: string | null };

describe('RF-ALI-ALIMENTO-001 Buscar alimento por nome', () => {
  it('[RF-ALI-ALIMENTO-001] C01 Busca encontra itens do catálogo base e da família', async () => {
    const h = await makeHarness([familyFood({ foodId: 'F-IOG', name: 'Iogurte caseiro da vó', category: 'dairy' })]);
    const { status, body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'IOGURTE' });
    expect(status).toBe(200);
    expect(body.items.map((i) => [i.source, i.name])).toEqual([
      ['family', 'Iogurte caseiro da vó'],
      ['base', 'Iogurte desnatado'],
      ['base', 'Iogurte grego natural'],
      ['base', 'Iogurte natural integral'],
    ]);
    // Acentos e marca: "feijao" acha "Feijão carioca cozido".
    expect((await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'feijao' })).body.items[0]?.name).toBe('Feijão carioca cozido');
  });

  it('[RF-ALI-ALIMENTO-001] C02 Busca sem resultado', async () => {
    const h = await makeHarness();
    expect((await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'xyzw' })).body).toEqual({ items: [], nextCursor: null });
  });

  it('[RF-ALI-ALIMENTO-001] C03 Busca curta demais', async () => {
    const h = await makeHarness();
    const reply = await h.get(PEOPLE.marina, 'SearchFoods', { text: 'i' });
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('search-too-short');
  });

  it('without text the catalog is listed, family first (DEC-071)', async () => {
    const h = await makeHarness([familyFood()]);
    const { body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', {});
    expect(body.items[0]).toMatchObject({ source: 'family', name: 'Pão da padaria da esquina' });
    expect(body.items).toHaveLength(8);
  });

  it('a base item copied by the family shows once, as the family copy', async () => {
    const h = await makeHarness([familyFood({ foodId: 'F-ARROZ', name: 'Arroz branco cozido', fromBaseFoodId: 'alimento-arroz-branco-cozido', verified: true })]);
    const { body } = await h.get<Page>(PEOPLE.marina, 'SearchFoods', { text: 'arroz' });
    expect(body.items.map((i) => i.foodId)).toEqual(['F-ARROZ']);
  });
});

describe('QRY-SearchFoods paginação e cursor (code review do PR 67, B10)', () => {
  const many = Array.from({ length: 30 }, (_, i) => familyFood({ foodId: `f-${i}`, name: `Alimento ${String(i + 1).padStart(2, '0')}` }));
  const token = (o: object) => Buffer.from(JSON.stringify(o), 'utf8').toString('base64url');

  it('30 alimentos: a segunda página traz do 26º em diante e termina', async () => {
    const h = await makeHarness(many);
    const page1 = await h.get(PEOPLE.marina, 'SearchFoods', {});
    expect(page1.body.items).toHaveLength(25);
    const page2 = await h.get(PEOPLE.marina, 'SearchFoods', { cursor: page1.body.nextCursor as string });
    expect(page2.status).toBe(200);
    expect((page2.body.items as Array<{ name: string }>)[0]!.name).toBe('Alimento 26');
  });

  it('cursor quebrado, negativo ou de outra busca responde 400', async () => {
    const h = await makeHarness(many);
    const page1 = await h.get(PEOPLE.marina, 'SearchFoods', {});
    for (const cursor of [token({ offset: -5, search: '|' }), token({ offset: 'x', search: '|' }), 'nao-e-base64', page1.body.nextCursor as string]) {
      const reply = await h.get(PEOPLE.marina, 'SearchFoods', cursor === page1.body.nextCursor ? { text: 'alimento', cursor } : { cursor });
      expect(reply.status, cursor).toBe(400);
      expect(reply.body.code).toBe('invalid-cursor');
    }
  });
});
