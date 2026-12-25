// Commands on sensitive data, only while the operator has it revealed (RN-BKO-VISAO-005).
import { describe, expect, it } from 'vitest';
import { DynamoReveals } from '../src/aws/index.ts';
import { whileRevealed, type Session, type TwoStepCommand } from '../src/core.ts';
import { MemoryReveals } from '../src/local/index.ts';
import { MINUTE, START } from './helpers.ts';

interface Body { readonly familyId: string; readonly goalId: string }

const body = { familyId: 'fam-1', goalId: 'g1' };
const session = { operator: { operatorId: 'bia' } } as Session;
const call = {} as Parameters<TwoStepCommand<Body>['execute']>[2];

const setup = () => {
  const reveals = new MemoryReveals();
  const clock = { at: START, now() { return this.at; } };
  const done: string[] = [];
  const command: TwoStepCommand<Body> = {
    preview: async ({ goalId }) => ({ effect: `Apaga ${goalId}.`, target: { type: 'family', id: 'fam-1' } }),
    execute: async ({ goalId }) => { done.push(goalId); return { result: {} }; },
  };
  return { reveals, clock, done, guarded: whileRevealed({ reveals, clock }, async ({ goalId }: Body) => (goalId === 'g1' ? 'marina' : undefined), command) };
};

describe('a command on sensitive data', () => {
  it('is refused in both steps without a reveal of that member, to that operator, still open', async () => {
    const { reveals, clock, done, guarded } = setup();
    const refused = { code: 'sensitive_not_revealed', status: 403 };
    const until = new Date(START.getTime() + MINUTE);
    reveals.open('fam-1', 'marina', 'rafa', until);
    reveals.open('fam-1', 'lia', 'bia', until);
    await expect(guarded.preview(body, session)).rejects.toMatchObject(refused);
    await expect(guarded.execute(body, session, call)).rejects.toMatchObject(refused);
    reveals.open('fam-1', 'marina', 'bia', until);
    expect(await guarded.preview(body, session)).toEqual({ effect: 'Apaga g1.', target: { type: 'member', id: 'marina' } });
    clock.at = until;
    await expect(guarded.execute(body, session, call)).rejects.toMatchObject(refused);
    clock.at = START;
    await guarded.execute(body, session, call);
    expect(done).toEqual(['g1']);
  });

  it('leaves to the command the answer for a record that does not exist', async () => {
    const { guarded } = setup();
    expect(await guarded.preview({ ...body, goalId: 'nope' }, session)).toMatchObject({ target: { type: 'family' } });
  });

  it('reads the reveal that the projector of the service keeps', async () => {
    const sent: { input: unknown }[] = [];
    const answers: unknown[] = [{ Item: { revealedUntil: START.toISOString() } }, {}];
    const reveals = new DynamoReveals({ send: async (command) => (sent.push(command as { input: unknown }), answers.shift()) }, 'read');
    expect(await reveals.until('fam-1', 'marina', 'bia')).toEqual(START);
    expect(sent[0]?.input).toEqual({ TableName: 'read', Key: { PK: 'FAMILY#fam-1', SK: 'REVEAL#marina#bia' }, ConsistentRead: true });
    expect(await reveals.until('fam-1', 'marina', 'bia')).toBeUndefined();
  });
});
