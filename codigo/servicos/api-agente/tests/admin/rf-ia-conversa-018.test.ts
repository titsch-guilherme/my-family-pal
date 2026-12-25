import { describe, expect, it } from 'vitest';
import { createAvailabilityReader } from '../../src/application/availability.ts';
import type { Pause } from '../../src/domain/team-controls.ts';
import { cardOf, makeChat, type Service } from '../chat.ts';
import { as, GUILHERME, NOW } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { makeAdmin, PAUSE, RESUME } from './world.ts';

const FAMILY = { familyId: 'fam-1', familyName: 'Família de Guilherme' };
const ONE_PERSON = { ...FAMILY, scope: 'user', userId: 'guilherme', userName: 'Guilherme' };
const WHOLE_FAMILY = { ...FAMILY, scope: 'family' };

const at = (day: string) => new Date(`${day}T12:00:00.000Z`);

describe('what a pause of the team does to the assistant, by itself', () => {
  const pause = (until: string | null): Pause => ({ ...FAMILY, scope: 'family', userId: null, userName: null, until, reasonCategory: 'other', reasonText: 'x', setBy: 'Rafa', setAt: NOW.toISOString() });

  /** Each reading takes the pauses of the moment. */
  const reading = (pausesOf: (userId: string) => readonly Pause[], now = NOW) => {
    const admin = makeAdmin();
    const reader = createAvailabilityReader({
      usage: admin.usage,
      settings: admin.settings,
      controls: { controlsOf: (_familyId, userId) => Promise.resolve({ exception: undefined, pauses: pausesOf(userId) }) },
      clock: { now: () => now },
      hasModel: true,
    });
    return (userId = 'guilherme') => reader.read(userId, GUILHERME);
  };

  it('[RF-IA-CONVERSA-018] C01 Pausado com data para voltar', async () => {
    expect(await reading(() => [pause('2026-12-20')])()).toEqual({ state: 'paused', until: '2026-12-20' });
  });

  it('[RF-IA-CONVERSA-018] C02 Pausado sem data', async () => {
    expect(await reading(() => [pause(null)])()).toEqual({ state: 'paused' });
  });

  it('[RF-IA-CONVERSA-018] C03 Pausa só de uma pessoa', async () => {
    const read = reading((userId) => (userId === 'guilherme' ? [pause(null)] : []));
    expect([await read('guilherme'), await read('ana')]).toEqual([{ state: 'paused' }, { state: 'available' }]);
  });

  it('[RF-IA-CONVERSA-018] C04 Pausa no meio de uma conversa', async () => {
    const pauses: Pause[] = [];
    const read = reading(() => pauses);
    expect(await read()).toEqual({ state: 'available' });
    pauses.push(pause(null));
    expect(await read()).toEqual({ state: 'paused' });
  });

  it('[RF-IA-CONVERSA-018] C05 Fim da pausa', async () => {
    const pausedUntil20 = () => [pause('2026-12-20')];
    expect(await reading(pausedUntil20, new Date('2026-12-19T23:59:59.999Z'))()).toEqual({ state: 'paused', until: '2026-12-20' });
    expect(await reading(pausedUntil20, new Date('2026-12-20T00:00:00.000Z'))()).toEqual({ state: 'available' });
  });
});

describe('RF-IA-CONVERSA-018 Assistente pausado pela equipe', () => {
  /** The backoffice and the chat over the same stores, with a clock that the test moves. */
  const world = async (...script: ConstructorParameters<typeof ScriptedModel>) => {
    let now = NOW;
    const clock = { now: () => now };
    const admin = makeAdmin(undefined, clock);
    const model = new ScriptedModel(...script);
    const service: Service = ({ query }) => Response.json(query === 'ListPendingInvites' ? { items: [{ inviteId: 'inv-1', invitedName: 'Pedro' }] } : { commandId: 'c', status: 'completed' });
    const chat = await makeChat(model, { ...admin, clock, service });
    const start = async (user = 'guilherme') => (await chat.app.inject({ url: '/agent/v1/queries/GetAssistantStart', headers: as(user) })).json() as Record<string, unknown>;
    return { admin, chat, model, start, moveTo: (day: string) => void (now = at(day)) };
  };

  it('[RF-IA-CONVERSA-018] C01 Pausado com data para voltar: tells the day, and the conversations are still there', async () => {
    const { admin, chat, start } = await world(say('Pronto.'));
    await chat.send('oi');
    await admin.change('rafa', PAUSE, { ...WHOLE_FAMILY, until: '2026-12-20' });
    expect(await start()).toMatchObject({ availability: 'paused', pausedUntil: '2026-12-20' });
    expect(await chat.list()).toHaveLength(1);
  });

  it('[RF-IA-CONVERSA-018] C02 Pausado sem data', async () => {
    const { admin, start } = await world();
    await admin.change('rafa', PAUSE, WHOLE_FAMILY);
    const answer = await start();
    expect(answer).toMatchObject({ availability: 'paused' });
    expect(answer).not.toHaveProperty('pausedUntil');
  });

  it('[RF-IA-CONVERSA-018] C03 Pausa só de uma pessoa: the other adult is answered', async () => {
    const { admin, chat, start } = await world(say('Pronto.'));
    await admin.change('rafa', PAUSE, ONE_PERSON);
    expect([(await start('guilherme')).availability, (await start('ana')).availability]).toEqual(['paused', 'available']);
    expect((await chat.send('oi', 'ana')).events.at(-1)).toMatchObject({ type: 'message.completed' });
  });

  it('[RF-IA-CONVERSA-018] C04 Pausa no meio de uma conversa: the answer ends, and the next request does not reach the model', async () => {
    const paused = Promise.withResolvers<void>();
    const { admin, chat, model } = await world({ deltas: ['Pronto.'], until: paused.promise });
    const answering = chat.send('oi');
    await chat.beingAnswered();
    await admin.change('rafa', PAUSE, WHOLE_FAMILY);
    paused.resolve();
    expect((await answering).events.at(-1)).toMatchObject({ type: 'message.completed' });

    const { events } = await chat.send('e agora?');
    expect(events).toMatchObject([{ type: 'message.failed', notice: { messageKey: 'assistant.paused.title' } }]);
    expect(model.requests).toHaveLength(1);
    expect(chat.calls.filter(({ body }) => body !== undefined)).toEqual([]);
  });

  it('[RF-IA-CONVERSA-018] C04 Pausa no meio de uma conversa: a card already open confirms nothing until the team resumes it', async () => {
    const { admin, chat } = await world(call('cancel_invite', { inviteId: 'inv-1' }));
    const { pendingActionId } = cardOf((await chat.send('cancela o convite do pedro')).events);
    const commands = () => chat.calls.filter(({ body }) => body !== undefined).map(({ query }) => query);
    await admin.change('rafa', PAUSE, WHOLE_FAMILY);
    expect(await chat.touch(pendingActionId)).toBe('assistant-paused');
    expect(commands()).toEqual([]);
    await admin.change('rafa', RESUME, { familyId: 'fam-1', scope: 'family' });
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect(commands()).toEqual(['RevokeInvite']);
  });

  it('[RF-IA-CONVERSA-018] C04 Pausa no meio de uma conversa: an open card can still be cancelled', async () => {
    const { admin, chat } = await world(call('cancel_invite', { inviteId: 'inv-1' }));
    const { pendingActionId } = cardOf((await chat.send('cancela o convite do pedro')).events);
    await admin.change('rafa', PAUSE, ONE_PERSON);
    expect(await chat.touch(pendingActionId, 'reject')).toBe('cancelled');
  });

  it('[RF-IA-CONVERSA-018] C05 Fim da pausa: when the team resumes it, and when the day comes', async () => {
    const { admin, chat, moveTo } = await world(say('Voltei.'), say('Voltei de novo.'));
    const last = async () => (await chat.send('oi')).events.at(-1);
    await admin.change('rafa', PAUSE, WHOLE_FAMILY);
    expect(await last()).toMatchObject({ type: 'message.failed' });
    await admin.change('rafa', RESUME, { familyId: 'fam-1', scope: 'family' });
    expect(await last()).toMatchObject({ type: 'message.completed' });
    await admin.change('rafa', PAUSE, { ...WHOLE_FAMILY, until: '2026-12-20' });
    expect(await last()).toMatchObject({ type: 'message.failed' });
    moveTo('2026-12-20');
    expect(await last()).toMatchObject({ type: 'message.completed' });
  });
});
