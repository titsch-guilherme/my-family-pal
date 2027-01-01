// @vitest-environment jsdom
// Which answers about the family count as a change, and whose each storage of the browser is (DIV-2772, ADR-0038). The whole
// app is in rf-idf-convite-013-nada-da-familia-anterior.test.tsx.
import type { SessionProvider } from '@mfp/web-auth';
import { tellMyFamily } from '@mfp/web-networking';
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchFamily } from '../src/auth/device-data.ts';

const session = { getSnapshot: () => ({ session: null }) } as unknown as SessionProvider;
let stop = () => {};
const watch = () => {
  const family = watchFamily(session, new QueryClient());
  stop = family.start();
  return family;
};
const read = (familyId: string | null, askedAt = performance.now()) => tellMyFamily({ familyId, askedAt });
const here = (familyId: string | null) => tellMyFamily({ familyId });
const keep = () => [localStorage, sessionStorage].forEach((storage) => storage.setItem('mfp.draft', 'x'));
const kept = () => [localStorage, sessionStorage].map((storage) => storage.getItem('mfp.draft') !== null);
const owners = () => [localStorage, sessionStorage].map((storage) => storage.getItem('mfp.family'));

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  stop();
  vi.restoreAllMocks();
});

describe('[RF-IDF-CONVITE-013] De qual família é esta página', () => {
  it('[RF-IDF-CONVITE-013] C02 o que não diz de quem é sai quando a troca vem depois', () => {
    const family = watch();
    keep();
    read('a');
    expect(kept()).toEqual([true, true]);
    // From before the owner was written, by a page already open.
    localStorage.removeItem('mfp.family');
    sessionStorage.removeItem('mfp.family');
    read('b');
    expect(kept()).toEqual([false, false]);
    expect(owners()).toEqual(['b', 'b']);
    expect(family.changes()).toBe(1);
  });

  it('[RF-IDF-CONVITE-013] C02 cada armazenamento tem o seu dono', () => {
    watch();
    read('a');
    keep();
    localStorage.setItem('mfp.family', 'b');
    read('b');
    expect(kept()).toEqual([true, false]);
    expect(owners()).toEqual(['b', 'b']);
  });

  it('[RF-IDF-CONVITE-013] C02 quem aceita o convite grava a família nova na hora, sem recomeçar a tela', () => {
    const family = watch();
    read('a');
    keep();
    forgetFamilyStorage();
    here('b');
    expect(kept()).toEqual([false, false]);
    expect(owners()).toEqual(['b', 'b']);
    expect(family.changes()).toBe(0);
  });

  it.each([
    ['aceitar', 'a', 'b', ['a', null]],
    ['sair', 'a', null, ['a']],
    ['criar', null, 'b', [null]],
  ] as const)('[RF-IDF-CONVITE-013] C02 depois de %s, uma leitura atrasada não conta como troca', (_how, before, after, late) => {
    const family = watch();
    read(before);
    const askedBefore = performance.now();
    if (before) forgetFamilyStorage();
    here(after);
    keep();
    for (const answer of late) {
      read(answer, askedBefore);
      read(answer);
    }
    read(after);
    expect(kept()).toEqual([true, true]);
    expect(owners()).toEqual([after, after]);
    expect(family.changes()).toBe(0);
    // Once the projection had time to know, it is a change again.
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + 31_000);
    read('c');
    expect(family.changes()).toBe(after ? 1 : 0);
  });
});
