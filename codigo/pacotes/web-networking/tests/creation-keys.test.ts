// The key of a creation sent again after a lost answer (DIV-2084).
import { describe, expect, it } from 'vitest';
import { createCreationKeys } from '../src/index.ts';

const keysFor = () => {
  let n = 0;
  const keys = createCreationKeys<'CreateA' | 'CreateB'>({ CreateA: ['DeleteA'], CreateB: ['CreateB'] }, () => `key-${++n}`);
  const sent: string[] = [];
  const create = async (name: 'CreateA' | 'CreateB', body: object, answered: boolean) =>
    keys
      .creating(name, body, async (key) => {
        sent.push(key);
        if (!answered) throw new Error('lost');
      })
      .catch(() => undefined);
  return { keys, sent, create };
};

describe('createCreationKeys', () => {
  it('keeps the key until the creation is answered; the same body after that is another creation', async () => {
    const { sent, create } = keysFor();
    await create('CreateA', { name: 'x' }, false);
    await create('CreateA', { name: 'x' }, false);
    await create('CreateA', { name: 'x' }, true);
    await create('CreateA', { name: 'x' }, true);
    expect(sent).toEqual(['key-1', 'key-1', 'key-1', 'key-2']);
  });

  it('gives its own key to another body and to another command', async () => {
    const { sent, create } = keysFor();
    await create('CreateA', { name: 'x' }, false);
    await create('CreateA', { name: 'y' }, false);
    await create('CreateB', { name: 'x' }, false);
    expect(new Set(sent).size).toBe(3);
  });

  it('gives its own key to the same body over another list', async () => {
    const { keys } = keysFor();
    const sent: string[] = [];
    const take = (shown: string[]) => keys.creating('CreateA', { position: 0 }, async (key) => { sent.push(key); throw new Error('lost'); }, shown).catch(() => undefined);
    await take(['x', 'y']);
    await take(['x', 'y']);
    await take(['y']);
    expect(sent).toEqual(['key-1', 'key-1', 'key-2']);
  });

  it('forgets the key only after a command that may have changed what was made', async () => {
    const { keys, sent, create } = keysFor();
    await create('CreateA', { name: 'x' }, false);
    keys.answered('DeleteB');
    await create('CreateA', { name: 'x' }, false);
    keys.answered('DeleteA');
    await create('CreateA', { name: 'x' }, false);
    expect(sent).toEqual(['key-1', 'key-1', 'key-2']);
  });
});
