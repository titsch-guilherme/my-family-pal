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

  it('[RF-ALI-DIARIO-009] C03 Favoritos são da família', async () => {
    const h = await makeHarness();
    const item = { familyId: FAMILY, itemKind: 'food', itemId: IOGURTE };
    await h.ok(PEOPLE.marina, 'SetFavoriteItem', { ...item, memberId: MEMBERS.marina, favorite: true });
    // Já é favorito da família: Guilherme marcar de novo não muda nada, e desmarcar vale para todos.
    await h.ok(PEOPLE.guilherme, 'SetFavoriteItem', { ...item, memberId: MEMBERS.guilherme, favorite: true });
    expect(h.eventTypes()).toEqual(['FavoriteItemSet']);
    expect(favorites(h)).toHaveLength(1);
    await h.ok(PEOPLE.guilherme, 'SetFavoriteItem', { ...item, memberId: MEMBERS.guilherme, favorite: false });
    expect(favorites(h)).toEqual([]);
  });

  it('[RF-ALI-DIARIO-009] C03 o que cada membro tinha marcado antes conta para a família até alguém mudar (DEC-1563)', async () => {
    const h = await makeHarness();
    const item = { familyId: FAMILY, memberId: MEMBERS.guilherme, itemKind: 'food', itemId: IOGURTE };
    const old = { memberId: MEMBERS.marina, itemKind: 'food', itemId: IOGURTE, favorite: true, at: '2026-12-07T10:00:00.000Z' };
    await h.store.commit({
      puts: [{ record: { familyId: FAMILY, kind: 'favorite', id: `${MEMBERS.marina}#food#${IOGURTE}`, version: 1, data: old }, expectedVersion: 0 }],
      deletes: [],
      events: [],
      meta: { correlationId: 'c', traceparent: undefined, causationId: 'k', actorType: 'user' },
    } as unknown as Parameters<typeof h.store.commit>[0]);
    await h.ok(PEOPLE.guilherme, 'SetFavoriteItem', { ...item, favorite: true });
    expect(h.eventTypes()).toEqual([]);
    await h.ok(PEOPLE.guilherme, 'SetFavoriteItem', { ...item, favorite: false });
    expect(h.eventTypes()).toEqual(['FavoriteItemSet']);
    expect(favorites(h).filter((f) => f.scope === 'family')).toEqual([]);
  });
});
