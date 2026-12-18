import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// Who was removed learns it on the next open of the app, on any device: GetMyContext says from which family.
type Context = { family: { name: string } | null; removedFromFamilyName?: string };

describe('RF-IDF-FAMILIA-006 Remover membro adulto', () => {
  const removed = async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.commands.familyWithMembers();
    await h.sync();
    const name = h.commands.repo.families.get(familyId)!.name;
    await h.commands.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: marinaId });
    await h.sync();
    return { h, familyId, name };
  };
  const context = (h: Awaited<ReturnType<typeof makeHarness>>, who: (typeof PEOPLE)[keyof typeof PEOPLE]) =>
    h.read<Context>(who, 'GetMyContext');

  it('[RF-IDF-FAMILIA-006] C01 Remover adulto ativo: the removed person gets the name of the family; who removed does not', async () => {
    const { h, name } = await removed();
    expect(await context(h, PEOPLE.marina)).toMatchObject({ family: null, removedFromFamilyName: name });
    expect(await context(h, PEOPLE.guilherme)).not.toHaveProperty('removedFromFamilyName');
  });

  it('[RF-IDF-FAMILIA-006] C01 Remover adulto ativo: the name is the one the family had when the person was removed', async () => {
    const { h, familyId, name } = await removed();
    await h.commands.ok(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Outro nome' });
    await h.sync();
    expect((await context(h, PEOPLE.marina)).removedFromFamilyName).toBe(name);
  });

  it('[RF-IDF-FAMILIA-006] C01 Remover adulto ativo: the notice ends when the person creates a family', async () => {
    const { h } = await removed();
    await h.commands.ok(PEOPLE.marina, 'CreateFamily', { name: 'Família de Marina' });
    await h.sync();
    const inFamily = await context(h, PEOPLE.marina);
    expect(inFamily.family?.name).toBe('Família de Marina');
    expect(inFamily).not.toHaveProperty('removedFromFamilyName');
    expect(h.commands.repo.users.get(PEOPLE.marina.userId)).not.toHaveProperty('removedFromFamilyName');
  });

  it('[RF-IDF-FAMILIA-006] C01 Remover adulto ativo: the notice ends when the person joins a family by invite', async () => {
    const { h, familyId } = await removed();
    const invite = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Marina' });
    await h.commands.ok(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.commands.tokenOf(invite.url) });
    await h.sync();
    const back = await context(h, PEOPLE.marina);
    expect(back.family).not.toBeNull();
    expect(back).not.toHaveProperty('removedFromFamilyName');
  });

  it('[RF-IDF-FAMILIA-008] who left by their own choice is not told they were removed', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    await h.sync();
    const left = await context(h, PEOPLE.marina);
    expect(left.family).toBeNull();
    expect(left).not.toHaveProperty('removedFromFamilyName');
  });
});
