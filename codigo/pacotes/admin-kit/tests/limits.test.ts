// The calls of an operator over every service (RN-BKO-API-006).
import AdminRemoveMember from '@mfp/contracts/family/admin/commands/AdminRemoveMember.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { DynamoCallCounter } from '../src/aws/index.ts';
import { CALLS_PER_DAY, limitCalls } from '../src/core.ts';
import { MemoryCallCounter } from '../src/local/index.ts';
import { MINUTE, START, makeSide } from './helpers.ts';

const clockAt = (iso: string) => ({ at: new Date(iso), now() { return this.at; } });

describe('limit of calls of an operator', () => {
  it('takes 20 in a second, and the next second starts again', async () => {
    const clock = clockAt('2026-12-24T12:00:00.100Z');
    const limit = limitCalls({ calls: new MemoryCallCounter(), clock });
    for (let i = 0; i < 20; i++) await limit('bia');
    await expect(limit('bia')).rejects.toMatchObject({ code: 'rate_limited', status: 429, retryAfterSeconds: 1, first: true });
    await expect(limit('bia')).rejects.toMatchObject({ first: false });
    await limit('rafa');
    clock.at = new Date('2026-12-24T12:00:01.000Z');
    await limit('bia');
  });

  it('takes 10,000 in a day, and says how long until the next one', async () => {
    let inDay = CALLS_PER_DAY;
    const limit = limitCalls({ calls: { add: async () => ({ inSecond: 1, inDay: inDay++ }) }, clock: clockAt('2026-12-24T23:59:00.500Z') });
    await limit('bia');
    await expect(limit('bia')).rejects.toMatchObject({ code: 'rate_limited', retryAfterSeconds: 60, first: true });
    await expect(limit('bia')).rejects.toMatchObject({ first: false });
  });

  it('refuses before the operation runs, with one record in the trail', async () => {
    const side = makeSide('command');
    let ran = 0;
    side.admin.command(AdminRemoveMember, { preview: async () => ({ effect: String(++ran), target: { type: 'family', id: 'f' } }), execute: async () => ({ result: {} }) });
    const body = { familyId: 'f', memberId: 'm', reason: { category: 'support', text: 'Caso' }, dryRun: true };
    const answers = [];
    for (let i = 0; i < 23; i++) answers.push(await side.command('bia', 'AdminRemoveMember', body));
    expect(ran).toBe(20);
    expect(answers.map((a) => a.statusCode).slice(19)).toEqual([200, 429, 429, 429]);
    expect(answers.at(-1)?.headers['retry-after']).toBe('1');
    expect(side.trail.records.filter(({ result }) => result === 'refused')).toMatchObject([{ operatorId: 'bia', code: 'rate_limited', operation: 'AdminRemoveMember' }]);
  });

  it('limits an operator whose session is over too, so a loop does not fill the trail', async () => {
    const side = makeSide('command');
    side.admin.command(AdminRemoveMember, { preview: async () => ({ effect: '', target: { type: 'family', id: 'f' } }), execute: async () => ({ result: {} }) });
    side.clock.advance(9 * 60 * MINUTE);
    const answers = [];
    for (let i = 0; i < 25; i++) answers.push((await side.command('bia', 'AdminRemoveMember', { familyId: 'f', memberId: 'm' })).statusCode);
    expect(answers).toEqual([...Array(20).fill(401), ...Array(5).fill(429)]);
    expect(side.trail.records).toHaveLength(21);
    expect(side.trail.records.at(-1)).toMatchObject({ code: 'rate_limited', result: 'refused' });
  });

  it('counts in the table of every service, by the second and by the day, and the table drops the counts', async () => {
    const sent: { Key: { PK: string }; ExpressionAttributeValues: Record<string, number> }[] = [];
    const client = { send: async (command: unknown) => { sent.push((command as { input: (typeof sent)[number] }).input); return { Attributes: { calls: sent.length } }; } };
    expect(await new DynamoCallCounter(client, 'control').add('bia', START)).toEqual({ inSecond: 1, inDay: 2 });
    expect(sent.map(({ Key }) => Key.PK)).toEqual(['CALLS#bia#2026-12-24T12:00:00', 'CALLS#bia#2026-12-24']);
    const start = START.getTime() / 1000;
    expect(sent.map(({ ExpressionAttributeValues: values }) => values[':end']! - start)).toEqual([3601, 25 * 3600]);
  });
});
