import { describe, expect, it } from 'vitest';
import { IOGURTE } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const favorites = (h: Awaited<ReturnType<typeof makeHarness>>) =>
  [...h.store.records.entries()]
    .filter(([k]) => k.startsWith(`${FAMILY}#favorite#`))
    .map(([, r]) => r.data as Record<string, unknown>)
    .filter((f) => f.favorite);

describe('RF-ALI-DIARIO-009 Favoritos e recentes', () => {
  it('[RF-ALI-DIARIO-009] C01 Marcar favorito', async () => {
    const h = await makeHarness();
    const body = { familyId: FAMILY, memberId: MEMBERS.marina, itemKind: 'food', itemId: IOGURTE };
    await h.ok(PEOPLE.marina, 'SetFavoriteItem', { ...body, favorite: true });
    expect(favorites(h)).toEqual([expect.objectContaining({ memberId: MEMBERS.marina, itemKind: 'food', itemId: IOGURTE })]);
    // Marcar de novo não muda nada nem publica evento.
    await h.ok(PEOPLE.marina, 'SetFavoriteItem', { ...body, favorite: true });
    await h.ok(PEOPLE.marina, 'SetFavoriteItem', { ...body, favorite: false });
    expect(favorites(h)).toEqual([]);
    expect(h.eventTypes()).toEqual(['FavoriteItemSet', 'FavoriteItemSet']);
    const unknown = await h.send(PEOPLE.marina, 'SetFavoriteItem', { ...body, itemId: 'nada', favorite: true });
    expect(unknown.body.code).toBe('food-not-found');
  });

  it('[RF-ALI-DIARIO-009] C03 Favoritos são de cada membro', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetFavoriteItem', { familyId: FAMILY, memberId: MEMBERS.marina, itemKind: 'food', itemId: IOGURTE, favorite: true });
    expect(favorites(h).filter((f) => f.memberId === MEMBERS.guilherme)).toEqual([]);
  });
});
