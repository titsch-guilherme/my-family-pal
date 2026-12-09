import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-003 Nome da família', () => {
  it('[RF-IDF-FAMILIA-003] Renomear', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const result = await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Casa Silva' });
    expect(result).toMatchObject({ name: 'Casa Silva' });
    expect(h.family(familyId)?.name).toBe('Casa Silva');
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.FamilyRenamed.v1', data: { familyId, name: 'Casa Silva' } });
  });

  it('[RF-IDF-FAMILIA-003] Sem permissão', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const denied = await h.send(PEOPLE.marina, 'RenameFamily', { familyId, name: 'Casa da Marina' });
    expect(denied.status).toBe(403);
    expect(denied.body.code).toBe('admin-required');
    const outsider = await h.send(PEOPLE.outsider, 'RenameFamily', { familyId, name: 'Invasão' });
    expect(outsider.status).toBe(403);
    expect(outsider.body.code).toBe('not-a-family-member');
    expect(h.family(familyId)?.name).toBe('Família de Guilherme');
  });
});
