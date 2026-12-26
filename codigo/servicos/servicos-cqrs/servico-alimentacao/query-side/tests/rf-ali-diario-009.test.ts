import { describe, expect, it } from 'vitest';
import { entry, seedEntries, seedFavorite, seedMemberFavorite } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

type Lists = { recent: Array<Record<string, unknown>>; favorites: Array<Record<string, unknown>> };
const IOGURTE = 'alimento-iogurte-natural-integral';

describe('RF-ALI-DIARIO-009 Favoritos e recentes', () => {
  it('[RF-ALI-DIARIO-009] C01 Marcar favorito', async () => {
    const h = await makeHarness();
    await seedFavorite(h.views, MEMBERS.marina, IOGURTE);
    await seedFavorite(h.views, MEMBERS.marina, 'alimento-suco-de-laranja', false);
    const r = await h.get<Lists>(PEOPLE.marina, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.marina });
    // O favorito mostra a porção padrão do alimento (pote de 170 g).
    expect(r.body.favorites).toEqual([
      { itemKind: 'food', itemId: IOGURTE, name: 'Iogurte natural integral', values: { kcal: 103.7, proteinG: 6, carbsG: 8, fatG: 4.9 }, verified: true, lastQuantity: 1, measureName: 'pote', baseAmount: 170, baseUnit: 'g', nutrients: expect.objectContaining({ sodium: 85 }) },
    ]);
  });

  it('[RF-ALI-DIARIO-009] C02 Recentes', async () => {
    const h = await makeHarness();
    await seedEntries(
      h.views,
      entry({ date: '2026-12-07', quantity: 2, values: { kcal: 230.4, proteinG: 4.5, carbsG: 50.4, fatG: 0.4 } }),
      entry({ date: '2026-12-08', quantity: 1 }),
      entry({ date: '2026-12-06', sourceId: IOGURTE, name: 'Iogurte natural integral', measureId: 'medida-pote', measureName: 'pote' }),
      entry({ date: '2026-12-08', kind: 'quick', sourceId: null, name: 'Calorias rápidas' }),
      entry({ date: '2026-11-01', sourceId: 'alimento-feijao-carioca-cozido', name: 'Feijão carioca cozido' }),
    );
    const r = await h.get<Lists>(PEOPLE.marina, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.marina });
    // Do mais recente ao mais antigo, distintos, com a última quantidade; calorias rápidas e o que passou de 30 dias ficam de fora.
    expect(r.body.recent.map((i) => [i.name, i.lastQuantity])).toEqual([
      ['Arroz branco cozido', 1],
      ['Iogurte natural integral', 1],
    ]);
    expect(r.body.recent[0]).toMatchObject({ itemKind: 'food', itemId: 'alimento-arroz-branco-cozido', lastMeasureId: 'medida-escumadeira', verified: true });
  });

  it('[RF-ALI-DIARIO-009] C03 Favoritos são da família', async () => {
    const h = await makeHarness();
    await seedFavorite(h.views, MEMBERS.marina, IOGURTE);
    const r = await h.get<Lists>(PEOPLE.guilherme, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.guilherme });
    expect(r.body.favorites.map((f) => f.itemId)).toEqual([IOGURTE]);
    // Os recentes continuam de cada membro.
    await seedEntries(h.views, entry({ date: '2026-12-08' }));
    expect((await h.get<Lists>(PEOPLE.guilherme, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.guilherme })).body.recent).toEqual([]);
  });

  it('[RF-ALI-DIARIO-009] C03 os favoritos que cada membro tinha se juntam, sem repetir, até a família mudar o item (DEC-1563)', async () => {
    const h = await makeHarness();
    const ids = async () => (await h.get<Lists>(PEOPLE.guilherme, 'ListRecentAndFavoriteItems', { memberId: MEMBERS.guilherme })).body.favorites.map((f) => f.itemId);
    await seedMemberFavorite(h.views, MEMBERS.marina, IOGURTE);
    await seedMemberFavorite(h.views, MEMBERS.guilherme, IOGURTE, false, '2026-12-08T10:00:00.000Z');
    await seedMemberFavorite(h.views, MEMBERS.guilherme, 'alimento-suco-de-laranja', true, '2026-12-08T10:00:00.000Z');
    await seedMemberFavorite(h.views, MEMBERS.marina, 'alimento-suco-de-laranja');
    expect(await ids()).toEqual(['alimento-suco-de-laranja', IOGURTE]);
    await seedFavorite(h.views, MEMBERS.guilherme, IOGURTE, false, '2026-12-09T10:00:00.000Z');
    expect(await ids()).toEqual(['alimento-suco-de-laranja']);
  });
});
