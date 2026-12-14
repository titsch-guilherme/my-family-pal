import { describe, expect, it } from 'vitest';
import { ARROZ, IOGURTE, dayEntries, logBody } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-DIARIO-017 Adicionar vários itens de uma vez', () => {
  it('[RF-ALI-DIARIO-017] C01 Juntar e registrar', async () => {
    const h = await makeHarness();
    const { entryIds } = await h.ok<{ entryIds: string[] }>(
      PEOPLE.marina,
      'LogFood',
      logBody([{ kind: 'food', foodId: ARROZ, measureId: 'medida-escumadeira', quantity: 1 }, { kind: 'food', foodId: IOGURTE, measureId: 'medida-colher-de-sopa', quantity: 1 }]),
    );
    expect(entryIds).toHaveLength(2);
    expect(dayEntries(h, MEMBERS.marina).map((e) => [e.name, e.quantity, e.measureName])).toEqual([
      ['Arroz branco cozido', 1, 'escumadeira'],
      ['Iogurte natural integral', 1, 'colher de sopa'],
    ]);
    // Um evento só para o lote.
    expect(h.eventTypes()).toEqual(['DiaryEntriesLogged']);
  });

  it('[RF-ALI-DIARIO-017] C02 Desistir', async () => {
    const h = await makeHarness();
    // Um item inválido no lote: nada entra (tudo ou nada).
    const r = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ }, { kind: 'food', foodId: 'nada' }]));
    expect(r.status).toBe(404);
    expect(dayEntries(h, MEMBERS.marina)).toEqual([]);
    expect(h.store.outbox).toEqual([]);
    const tooMany = await h.send(PEOPLE.marina, 'LogFood', logBody(Array.from({ length: 21 }, () => ({ kind: 'food', foodId: ARROZ }))));
    expect(tooMany.status).toBe(400);
  });
});
