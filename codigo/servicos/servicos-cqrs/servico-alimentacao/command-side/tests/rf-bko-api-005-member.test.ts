// The targets and the restrictions of a member for the operators (RF-BKO-API-005): only while the operator has them revealed.
import { describe, expect, it } from 'vitest';
import { DynamoReveals } from '../src/adapters/outbound/dynamodb/dynamo-reveals.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, MEMBERS, NOW, PEOPLE } from './helpers.ts';

const TARGETS = { mode: 'grams', proteinG: 137, carbsG: 211, fatG: 59 } as const;
const targetsOf = (memberId: string, targets: object = TARGETS) => ({ familyId: FAMILY, memberId, targets });
const restrictionsOf = (memberId: string) => ({ familyId: FAMILY, memberId, diet: 'vegetarian', restrictions: ['lactose-intolerance'] });
const minutes = (n: number) => new Date(NOW.getTime() + n * 60_000);

const setup = async () => {
  const h = await makeAdminHarness();
  const stored = (kind: string, memberId: string) => h.store.records.get(`${FAMILY}#${kind}#${memberId}`)?.data as Record<string, unknown> | undefined;
  return { ...h, stored };
};

describe('management of the data of a member', () => {
  it('[RF-BKO-API-005] C02 Meta de macros pede revelação: refuses both steps, and changes nothing', async () => {
    const h = await setup();
    const refused = { status: 403, body: { code: 'sensitive_not_revealed' } };
    expect(await h.preview('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina))).toMatchObject(refused);
    expect(await h.preview('bia', 'AdminSetDietaryRestrictions', restrictionsOf(MEMBERS.marina))).toMatchObject(refused);
    // A reveal is for one operator and one member, until its deadline.
    h.reveals.open(FAMILY, MEMBERS.marina, 'rafa', minutes(30));
    h.reveals.open(FAMILY, MEMBERS.lia, 'bia', minutes(30));
    h.reveals.open(FAMILY, MEMBERS.marina, 'bia', minutes(0));
    expect(await h.preview('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina))).toMatchObject(refused);
    // Revealed for the preview, over at the confirmation.
    h.reveals.open(FAMILY, MEMBERS.marina, 'bia', minutes(5));
    const { body } = await h.preview('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina));
    h.reveals.open(FAMILY, MEMBERS.marina, 'bia', minutes(-1));
    expect(await h.admin('bia', 'AdminSetMemberMacroTargets', { ...targetsOf(MEMBERS.marina), reason: REASON, confirmationId: body.result.confirmationId })).toMatchObject(refused);
    expect(h.stored('targets', MEMBERS.marina)).toBeUndefined();
    expect(h.store.outbox).toEqual([]);
  });

  it('[RF-BKO-API-005] C03 Dependente: changes what a guardian could, with the team as the author', async () => {
    const h = await setup();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', { ...restrictionsOf(MEMBERS.lia), diet: null });
    h.reveals.open(FAMILY, MEMBERS.lia, 'bia', minutes(30));
    const { status, body, effect } = await h.confirm('bia', 'AdminSetDietaryRestrictions', restrictionsOf(MEMBERS.lia));
    expect(status, JSON.stringify(body)).toBe(200);
    expect(h.stored('restrictions', MEMBERS.lia)).toMatchObject({ diet: 'vegetarian', restrictions: ['lactose-intolerance'], excludedAllergens: ['milk'], changedBy: 'mfp-team', version: 2 });
    expect(h.eventTypes()).toEqual(['DietaryRestrictionsSet', 'DietaryRestrictionsSet']);
    expect(h.store.outbox.at(-1)?.actortype).toBe('admin');
    expect(effect).toBe('Nas restrições alimentares do membro, mudam: dieta. A família vê o autor "Equipe My Family Pal".');
    expect(h.trail.records.at(-1)).toMatchObject({ operation: 'AdminSetDietaryRestrictions', target: { type: 'member', id: MEMBERS.lia }, familyId: FAMILY, reason: REASON, result: 'done', changes: [{ field: 'diet' }] });
  });

  it('keeps the values of the targets out of the effect, the trail and the logs, and applies the rules of the app', async () => {
    const h = await setup();
    h.reveals.open(FAMILY, MEMBERS.marina, 'bia', minutes(30));
    const { status, effect } = await h.confirm('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina));
    expect(status).toBe(200);
    expect(h.stored('targets', MEMBERS.marina)).toMatchObject({ targets: { proteinG: 137, origin: 'manual' }, changedBy: 'mfp-team' });
    expect(effect).toContain('mudam: proteínas; carboidratos; gorduras; modo de edição.');
    expect(`${effect}${JSON.stringify(h.trail.records)}${h.logs.join('')}`).not.toMatch(/137|211|\b59\b/);
    expect((await h.preview('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina))).body.result.effect).toBe('Na meta diária do membro: os valores ficam como estão.');
    expect(await h.preview('bia', 'AdminSetMemberMacroTargets', targetsOf(MEMBERS.marina, { mode: 'grams', proteinG: null, carbsG: null, fatG: null }))).toMatchObject({ status: 422, body: { code: 'macro-required' } });
  });

  it('reads the reveal of the operator in DynamoDB', async () => {
    const sent: { input: unknown }[] = [];
    const reveals = new DynamoReveals({ send: async (command: unknown) => (sent.push(command as { input: unknown }), { Item: { revealedUntil: NOW.toISOString() } }) } as never, 'read');
    expect(await reveals.until(FAMILY, 'marina', 'bia')).toEqual(NOW);
    expect(sent[0]?.input).toEqual({ TableName: 'read', Key: { PK: `FAMILY#${FAMILY}`, SK: 'REVEAL#marina#bia' }, ConsistentRead: true });
  });
});
