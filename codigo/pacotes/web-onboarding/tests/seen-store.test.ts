import { describe, expect, it, vi } from 'vitest';
import { createSeenStore, pendingPages, SEEN_KEY, TOUR, type SeenStorage } from '../src/index.ts';

const memory = (initial?: string) => {
  const data = new Map<string, string>(initial === undefined ? [] : [[SEEN_KEY, initial]]);
  const storage: SeenStorage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) };
  return { data, storage };
};
const ALL = { family: 1, nutrition: 1, health: 1, 'tasks-calendar': 1, assistant: 1 };
const launched = ['nutrition', 'health', 'tasks', 'assistant', 'family'];

describe('record of this browser (ADR-0091 item 3)', () => {
  it('[RF-ONB-REGISTRO-001] C01 o que foi visto continua na próxima abertura', () => {
    const { storage } = memory();
    createSeenStore(() => storage).record(ALL);
    expect(pendingPages(TOUR, launched, createSeenStore(() => storage).read())).toEqual([]);
  });

  it('[RF-ONB-REGISTRO-001] C04 o registro não sai do aparelho: só o módulo e a revisão, numa chave do navegador, sem chamada', () => {
    const fetched = vi.spyOn(globalThis, 'fetch');
    const { data, storage } = memory();
    createSeenStore(() => storage).record({ nutrition: 2 });
    expect([...data]).toEqual([['mfp.onboarding.seen', '{"version":1,"seen":{"nutrition":2}}']]);
    expect(fetched).not.toHaveBeenCalled();
    fetched.mockRestore();
  });

  // The key has no person in it: whoever signs in next reads the same record (RN-ONB-REGISTRO-001, -003).
  it.each([
    ['C02 sair da conta e entrar de novo'],
    ['C03 outra pessoa no mesmo aparelho'],
  ])('[RF-ONB-REGISTRO-001] %s não mostra a apresentação outra vez', () => {
    const { data, storage } = memory();
    createSeenStore(() => storage).record(ALL);
    const nextSession = createSeenStore(() => storage);
    expect(pendingPages(TOUR, launched, nextSession.read())).toEqual([]);
    expect([...data.keys()]).toEqual([SEEN_KEY]);
  });

  it('never lowers a revision nor drops a module it does not know, also when another tab wrote meanwhile', () => {
    const { data, storage } = memory('{"version":1,"seen":{"nutrition":3,"garden":2}}');
    const store = createSeenStore(() => storage);
    store.read();
    storage.setItem(SEEN_KEY, '{"version":1,"seen":{"nutrition":3,"garden":2,"health":1}}');
    store.record({ nutrition: 1, family: 1 });
    expect(JSON.parse(data.get(SEEN_KEY)!)).toEqual({ version: 1, seen: { nutrition: 3, garden: 2, health: 1, family: 1 } });
  });

  it('[RF-ONB-REGISTRO-001] C05 sem poder gravar, vale a memória da aba', () => {
    const blocked = createSeenStore(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(blocked.read()).toEqual({});
    expect(() => blocked.record(ALL)).not.toThrow();
    expect(blocked.read()).toEqual(ALL);
    const full = createSeenStore(() => ({ getItem: () => null, setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } }));
    full.record({ family: 1 });
    full.record({ health: 1 });
    expect(full.read()).toEqual({ family: 1, health: 1 });
  });

  it('reads a damaged record, or one of another format, as nothing seen', () => {
    for (const raw of ['{', 'null', '[]', '{"version":2,"seen":{"family":1}}', '{"version":1,"seen":null}']) {
      expect(createSeenStore(() => memory(raw).storage).read()).toEqual({});
    }
    expect(createSeenStore(() => memory('{"version":1,"seen":{"family":1,"health":"2","menu":-1,"assistant":0}}').storage).read()).toEqual({ family: 1 });
  });
});
