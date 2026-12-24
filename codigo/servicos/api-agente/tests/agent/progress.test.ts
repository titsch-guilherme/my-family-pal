// What the assistant does with the progress of module 03, with a fake service.
import { beforeEach, describe, expect, it } from 'vitest';
import { cardOf, makeChat, type Service } from '../chat.ts';
import { GUILHERME } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active' },
];
const TODAY = '2026-12-08';
const DAY_7 = { entryId: 'entry-7', measureId: 'body-weight', value: 28.4, unit: 'kg', date: '2026-12-07' };

let model: ScriptedModel;
const setup = async (overrides: Parameters<typeof makeChat>[1] = {}) => {
  model = new ScriptedModel();
  const service: Service = ({ query }) => {
    if (query === 'ListFamilyMembers') return Response.json({ items: MEMBERS });
    if (query === 'GetProgressHistory') return Response.json({ items: [DAY_7] });
    return Response.json({ commandId: 'c', status: 'completed', result: { entryId: 'entry-8' } });
  };
  const chat = await makeChat(model, { service, ...overrides });
  return { ...chat, commands: () => chat.calls.filter(({ body }) => body !== undefined).map(({ query, body }) => [query, body]) };
};

let chat: Awaited<ReturnType<typeof setup>>;
beforeEach(async () => {
  chat = await setup();
});

const where = { entryId: 'entry-7', measureId: 'body-weight', entryDate: '2026-12-07' };

describe('progress, by the assistant', () => {
  it('records an entry', async () => {
    model.add(call('record_progress', { measureId: 'body-weight', value: 82.4, date: TODAY }), say('Registrei.'));
    expect(cardOf((await chat.send('pesei 82,4 hoje')).events)).toMatchObject({ title: 'Peso', meta: '82,4 kg · Hoje' });
    expect(chat.commands()).toEqual([['RecordProgress', { familyId: 'fam-1', memberId: 'guilherme', measureId: 'body-weight', value: 82.4, date: TODAY }]]);
  });

  it('shows a measure in the units of the person, of whoever it is', async () => {
    const units = { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'kg', food: 'metric' } as const;
    const { send, commands } = await setup({ members: { read: () => Promise.resolve({ ...GUILHERME, units }) } });
    model.add(call('record_progress', { memberId: 'lia', measureId: 'body-weight', value: 28.12 }), say('Registrei.'), call('record_progress', { measureId: 'circumference-neck', value: 38.1 }), say('Registrei.'));
    expect(cardOf((await send('a lia pesou 62')).events)).toMatchObject({ meta: '62 lb · Hoje' });
    expect(cardOf((await send('meu pescoço mede 15')).events)).toMatchObject({ meta: '15 in · Hoje' });
    expect(commands()).toMatchObject([['RecordProgress', { value: 28.12 }], ['RecordProgress', { value: 38.1 }]]);
  });

  it('corrects an entry', async () => {
    model.add(call('update_progress_entry', { ...where, value: 82.4 }), say('Corrigi.'));
    expect(cardOf((await chat.send('ontem era 82,4')).events)).toMatchObject({ title: 'Peso', meta: '82,4 kg · Ontem' });
    // What says where the entry is stays out of the command.
    expect(chat.commands()).toEqual([['UpdateProgressEntry', { familyId: 'fam-1', entryId: 'entry-7', value: 82.4 }]]);
  });

  it('deletes an entry only after the touch', async () => {
    model.add(call('delete_progress_entry', where));
    const { pendingActionId } = cardOf((await chat.send('apaga o peso de ontem')).events);
    expect(chat.commands()).toEqual([]);
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect(chat.commands()).toEqual([['DeleteProgressEntry', { familyId: 'fam-1', entryId: 'entry-7' }]]);
  });

  it('records a measure without a goal', async () => {
    model.add(call('record_progress', { measureId: 'circumference-neck', value: 38 }), say('Registrei.'));
    expect(cardOf((await chat.send('meu pescoço mede 38')).events)).toMatchObject({ title: 'Pescoço', meta: '38 cm · Hoje' });
    // No goal is needed, and none is made.
    expect(chat.commands().map(([query]) => query)).toEqual(['RecordProgress']);
  });

  it('records for a dependent, as who asked', async () => {
    model.add(call('record_progress', { memberId: 'lia', measureId: 'body-weight', value: 28 }), say('Registrei.'));
    expect(cardOf((await chat.send('a lia pesou 28')).events)).toMatchObject({ meta: '28 kg · Hoje', target: { displayName: 'Lia' } });
    expect(chat.commands()).toMatchObject([['RecordProgress', { memberId: 'lia', value: 28 }]]);
    expect(chat.calls.at(-1)?.headers).toMatchObject({ authorization: 'Bearer token-of-guilherme' });
  });
});
