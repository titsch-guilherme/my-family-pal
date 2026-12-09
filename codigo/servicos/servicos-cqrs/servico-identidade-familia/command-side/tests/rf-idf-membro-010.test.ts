import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-010 Matriz de permissões em todos os canais', () => {
  it('[RF-IDF-MEMBRO-010] Interface esconde ações não permitidas', async () => {
    const h = await makeHarness();
    const { familyId, liaId, guilhermeId } = await h.familyWithMembers();
    // What the member role may not do, the service refuses too (the UI hides it; RN-IDF-MEMBRO-013).
    for (const [name, body] of [
      ['CreateInvite', { familyId, invitedName: 'Pedro' }],
      ['AddDependent', { familyId, displayName: 'Theo' }],
      ['RemoveMember', { familyId, memberId: liaId }],
      ['ChangeMemberRole', { familyId, memberId: guilhermeId, role: 'member' }],
      ['RenameFamily', { familyId, name: 'Casa' }],
      ['CreateAccountLinkInvite', { familyId, memberId: liaId }],
    ] as const) {
      expect((await h.send(PEOPLE.marina, name, body)).status, name).toBe(403);
    }
  });

  it('[RF-IDF-MEMBRO-010] Servidor recusa mesmo sem a interface', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const before = structuredClone(h.family(familyId));
    const outboxSize = h.repo.outbox.length;
    const refused = await h.send(PEOPLE.marina, 'RenameFamily', { familyId, name: 'Casa da Marina' });
    expect(refused.status).toBe(403);
    expect(h.family(familyId)).toEqual(before);
    expect(h.repo.outbox).toHaveLength(outboxSize);
  });

  it('[RF-IDF-MEMBRO-010] Mesma regra no assistente', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const viaAssistant = await h.send({ ...PEOPLE.marina, type: 'assistant' }, 'RenameFamily', { familyId, name: 'Casa' });
    expect(viaAssistant.status).toBe(403);
    expect(viaAssistant.body.code).toBe('admin-required');
    const adminViaAssistant = await h.send({ ...PEOPLE.guilherme, type: 'assistant' }, 'RenameFamily', { familyId, name: 'Casa' });
    expect(adminViaAssistant.status).toBe(200);
    expect(h.repo.outbox.at(-1)?.actortype).toBe('assistant');
  });
});
